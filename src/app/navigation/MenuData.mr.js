export const menuData = {
    public: [
        { label: "मुख्यपृष्ठ", path: "/" },
        // {
        //   label: "आमच्याबद्दल",
        //   children: [
        //     { label: "आढावा", path: "/about/overview" },
        //     { label: "प्रशासन", path: "/about/chairman" },
        //     { label: "संपर्क", path: "/about/contact" },
        //   ],
        // },
        { label: "शोधा", path: "/search" },
        { label: "प्रवेश डॅशबोर्ड", path: "/admission-dashboard" },
        { label: "आयटीआय अल्पकालीन प्रशिक्षण", path: "/iti-short-term-training" },
        {
            label: "उमेदवार लॉगिन",
            children: [
                { label: "नवीन उमेदवार नोंदणी", path: "/candidate-registration" },
                { label: "नोंदणीकृत उमेदवार लॉगिन", path: "/candidate-login" }
            ],
        },
        
        { label: "डीव्हीईटी लॉगिन", path: "/dvet-login" },
        // {
        //   label: "आमच्याबद्दल",
        //   children: [
        //     { label: "आढावा", path: "/about/overview" },
        //     { label: "प्रशासन", path: "/about/chairman" },
        //     { label: "संपर्क", path: "/about/contact" },
        //   ],
        // },
    ],
     superadmin: [{ label: "डॅशबोर्ड", path: "/superadmin" }],
     candidate: [{ label: "डॅशबोर्ड", path: "/candidate" }],
};