/**
 * New activity creation: the name-only "Nouvelle activité"/"Nouvelle estimation" modal, plus the
 * shared record-building helpers used by that modal, the "Estimation" quick button, and
 * duplication. Split out of activities-form.ts (activity drawer form wiring).
 */
import { saveDatabase } from "../state/state.ts";
import { addActivity, getActivityById } from "../state/activities-repository.ts";
import { buildNewActivityRecord } from "../state/activity-defaults.ts";
import { showToast, generateUid } from "../utils/utils.ts";
import { requireNonEmpty } from "../utils/validation.ts";
import { activitiesState } from "./activities-table-state.ts";
import { renderActivities } from "./render.ts";
import { generateNextActivityId, openActivityDrawer } from "./financials.ts";
import { trapFocus, type FocusTrapController } from "../utils/focus-trap.ts";

function el<T extends Element = HTMLInputElement>(id: string): T | null {
  return (document.getElementById(id) as unknown as T) || null;
}

let newActivityModalIntent = "soumission";
let newActivityFocusTrap: FocusTrapController | null = null;

export function initNewActivityModal() {
  el("new-activity-modal-close")?.addEventListener("click", closeNewActivityModal);
  el("new-activity-modal-cancel")?.addEventListener("click", closeNewActivityModal);
  el("new-activity-modal-submit")?.addEventListener("click", submitNewActivityForm);
  el<HTMLFormElement>("new-activity-form")?.addEventListener("submit", submitNewActivityForm);
  window.addEventListener("keydown", e => {
    if (e.key === "Escape" && el("new-activity-modal")?.classList.contains("active")) {
      e.preventDefault();
      e.stopPropagation();
      closeNewActivityModal();
    }
  });
}

import {
  triggerOpenNewActivityModal,
  triggerCloseNewActivityModal,
  isNewActivityModalSubscribed
} from "../components/modals/NewActivityModal.tsx";

export function openNewActivityModal(intent = "soumission") {
  newActivityModalIntent = intent;
  if (isNewActivityModalSubscribed()) {
    triggerOpenNewActivityModal(intent);
    return;
  }
  const form = el<HTMLFormElement>("new-activity-form");
  if (form) form.reset();
  const titleEl = el("new-activity-modal-title");
  if (titleEl) titleEl.textContent = intent === "estimation" ? "Nouvelle estimation" : "Nouvelle activité";
  const modal = el("new-activity-modal");
  if (modal) {
    modal.classList.add("active");
    const nameInput = el("form-new-activity-name");
    if (newActivityFocusTrap) newActivityFocusTrap.deactivate();
    newActivityFocusTrap = trapFocus(modal, { initialFocusEl: nameInput || undefined });
  }
  el("modal-backdrop")?.classList.add("active");
}

export function closeNewActivityModal() {
  if (isNewActivityModalSubscribed()) {
    triggerCloseNewActivityModal();
    return;
  }
  if (newActivityFocusTrap) {
    newActivityFocusTrap.deactivate();
    newActivityFocusTrap = null;
  }
  el("new-activity-modal")?.classList.remove("active");
  el("modal-backdrop")?.classList.remove("active");
}

function submitNewActivityForm(e: Event) {
  e.preventDefault();
  const nameInput = el("form-new-activity-name");
  const name = nameInput ? nameInput.value.trim() : "";
  const nameError = requireNonEmpty(name, "Veuillez saisir le nom de l'activité.");
  if (nameError) {
    showToast(nameError, "warning");
    return;
  }
  const id = newActivityModalIntent === "estimation" ? createDraftActivity(name) : createActivity(name, "soumission");
  closeNewActivityModal();
  renderActivities();
  openActivityDrawer(id);
}

export function createActivity(name: string, mode = "soumission") {
  const id = generateNextActivityId();
  addActivity(buildNewActivityRecord(id, name, mode));
  saveDatabase();
  return id;
}

export function createDraftActivity(name: string) {
  const id = generateNextActivityId();
  addActivity(buildNewActivityRecord(id, name, "estimation"));
  activitiesState.draftActivityId = id;
  return id;
}

export function duplicateActivityAndOpen(sourceId: string) {
  const source = getActivityById(sourceId);
  if (!source) return;

  const clone = JSON.parse(JSON.stringify(source));
  clone.id = generateNextActivityId();
  clone.state = "brouillon";
  // Reservations keep the source's ids after a plain deep clone. ActivityDrawer.tsx uses each
  // reservation's id as the React key for its card, so reusing the source's ids makes React treat
  // the clone's cards as already-mounted (same keys) and skip (re-)initializing them — the
  // "Personnel requis"/"Équipements"/"Autres frais" lists (and the room tariff, used to build
  // billing lines) then come up empty/stale instead of reflecting the clone's own data.
  clone.reservations = (clone.reservations || []).map((r: any) => ({ ...r, id: generateUid("res") }));
  clone.planning_tasks = (clone.planning_tasks || []).map((t: any) => ({ ...t, done: false }));
  clone.submission = { file_link_id: "", generated_at: "", sent_at: "" };
  clone.contract = { file_link_id: "", approved_at: "" };
  clone.form = { file_link_id: "", linked_at: "" };
  clone.billed_at = "";
  clone.completed_at = "";

  addActivity(clone);
  saveDatabase();
  renderActivities();
  openActivityDrawer(clone.id);
}
