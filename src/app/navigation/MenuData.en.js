export const menuData = {
  public: [
    { label: "Home", path: "/" },
    { label: "Search", path: "/search" },
    { label: "Admission Dashboard", path: "/admission-dashboard" },
    { label: "ITI Short Term Training", path: "/iti-short-term-training" },
    {
            label: "Candidate Login",
            children: [
                { label: "New Candidate Registration", path: "/candidate-registration" },
                { label: "Registered Candidate Login", path: "/candidate-login" }
            ],
        },
    { label: "DVET Login", path: "/dvet-login" },
    // {
    //   label: "About Us",
    //   children: [
    //     { label: "Overview", path: "/about/overview" },
    //     { label: "Administration", path: "/about/chairman" },
    //     { label: "Contact", path: "/about/contact" },
    //   ],
    // },
  ],
      
  superadmin: [{ label: "Dashboard", path: "/superadmin" }],
  candidate: [{ label: "Dashboard", path: "/candidate" }],
};