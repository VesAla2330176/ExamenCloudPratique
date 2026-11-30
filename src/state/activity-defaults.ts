/** Champs par defaut d'une activite neuve (bouton "+ Nouvelle Activite" et documents Firestore incomplets). */
export function buildNewActivityRecord(id: string, name: string, mode: string) {
  return {
    id,
    responsable: "",
    responsable_first_name: "",
    responsable_last_name: "",
    responsable_same_as_manager: false,
    name,
    attendees_count: 0,
    date_start: "",
    date_end: "",
    description: "",
    coba: "",
    activity_manager: {
      first_name: "",
      last_name: "",
      type: "employe",
      phone: "",
      email: "",
      company_name: "",
      coba_client_number: "",
      address: "",
      city: "",
      province: "",
      postal_code: ""
    },
    client_type: "",
    responsable_address: "",
    responsable_city: "",
    responsable_province: "",
    responsable_postal_code: "",
    reservations: [],
    department: "",
    event_type: "",
    event_type_other: "",
    distributions: [],
    state: "brouillon",
    mode,
    submission: { file_link_id: "", generated_at: "", sent_at: "" },
    contract: { file_link_id: "", approved_at: "" },
    form: { file_link_id: "", linked_at: "" },
    supporting_docs: { folder_link_id: "", linked_at: "" },
    planning_tasks: [],
    billed_at: "",
    completed_at: "",
    notes: "",
    tax_overrides: null as {
      tps?: { mode: "rate" | "amount"; value: number; note: string };
      tvq?: { mode: "rate" | "amount"; value: number; note: string };
    } | null,
    non_taxable: false
  };
}
