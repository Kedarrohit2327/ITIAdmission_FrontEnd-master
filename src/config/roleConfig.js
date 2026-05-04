import { candidateServices } from "../api/services/candidate/candidateService";

export const ROLE_CONFIG = {
  candidate: {
    entity: "candidate",
    idField: "CandidateId",
    label: "Candidate",
    selfManaged: true,

    // Used by EntityContext to load own profile on login
    myProfileQueryKey: ["my-profile", "candidate"],
    myProfileFn: () => candidateServices.getCandidateProfileApi(),

    // Used by admin's loadEntityById()
    fetchQueryKey: (id) => ["entity", "candidate", id],
    fetchFn: (id) => candidateServices.getCandidateProfileByIdApi(id),
  },
  institute: {
    entity: "institute",
    idField: "CandidateId",
    label: "Institute",
    selfManaged: true,

    // Used by EntityContext to load own profile on login
    myProfileQueryKey: ["my-profile", "institute"],
    myProfileFn: () => candidateServices.getCandidateProfileApi(),

    // Used by admin's loadEntityById()
    fetchQueryKey: (id) => ["entity", "institute", id],
    fetchFn: (id) => candidateServices.getCandidateProfileByIdApi(id),
  },
  staff: {
    entity: "staff",
    idField: "CandidateId",
    label: "Staff",
    selfManaged: true,

    // Used by EntityContext to load own profile on login
    myProfileQueryKey: ["my-profile", "staff"],
    myProfileFn: () => candidateServices.getCandidateProfileApi(),

    // Used by admin's loadEntityById()
    fetchQueryKey: (id) => ["entity", "institute", id],
    fetchFn: (id) => candidateServices.getCandidateProfileByIdApi(id),
  },
  admin: {
    entity: null,
    idField: null,
    label: "Administrator",
    selfManaged: false,

    myProfileQueryKey: null,
    myProfileFn: null,

    fetchQueryKey: null,
    fetchFn: null,
  },
};
