const env = import.meta.env;

export const WebsiteConfig = {
    header1: {
        en: env.VITE_HEADER1_EN,
        mr: env.VITE_HEADER1_MR
    },
    header2: {
        en: env.VITE_HEADER2_EN,
        mr: env.VITE_HEADER2_MR
    },
    header3: {
        en: env.VITE_HEADER3_EN,
        mr: env.VITE_HEADER3_MR
    },
    addressLine1: {
        en: env.VITE_ADDRESSLINE1_EN,
        mr: env.VITE_ADDRESSLINE1_MR
    },
    addressLine2: {
        en: env.VITE_ADDRESSLINE2_EN,
        mr: env.VITE_ADDRESSLINE2_MR
    },
    copyright: {
        en: env.VITE_COPYRIGHT_EN,
        mr: env.VITE_COPYRIGHT_MR
    }
    
};