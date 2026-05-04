import { useState } from 'react';
import { ContactRound, Phone, Mail } from 'lucide-react';
import EntityGuard from "../../components/base/EntityGuard";
import FormCard from '../../components/base/FormCard';
import ChangeMobile from '../../components/candidate/ChangeMobile';
import ChangeEmail from '../../components/candidate/ChangeEmail';
import { useEntity } from "../../hooks/EntityProvider";
import { useUI } from '../../hooks/UIProvider';

const ChangeContact = () => {
    const { t } = useUI();
    const { activeEntityId } = useEntity();
    const [activeTab, setActiveTab] = useState('mobile');

    const TABS = [
        { key: 'mobile', label: t('ChangeContact_Tab_Mobile'), icon: Phone },
        { key: 'email', label: t('ChangeContact_Tab_Email'), icon: Mail },
    ];

    return (
        <EntityGuard requiredEntityType="candidate">
            <FormCard
                title={t('ChangeContact_Page_Title')}
                subtitle={t('ChangeContact_Page_Subtitle')}
                icon={ContactRound}
                size="sm"
                showFooter={false}
            >
                <div className="px-4 py-4 md:py-5 space-y-5">
                    {/* Tab switcher */}
                    <div className="flex rounded-xl bg-gray-100 p-1 gap-1 shadow-inner">
                        {TABS.map(({ key, label, icon: Icon }) => (
                            <button
                                key={key}
                                type="button"
                                onClick={() => setActiveTab(key)}
                                className={`
                                    flex-1 flex items-center justify-center gap-2 px-4 py-2.5
                                    rounded-lg text-sm font-semibold transition-all duration-200
                                    focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-indigo-400
                                    ${activeTab === key
                                        ? 'bg-white text-indigo-700 shadow-sm ring-1 ring-gray-200'
                                        : 'text-gray-500 hover:text-gray-700 hover:bg-white/60'
                                    }
                                `}
                            >
                                <Icon className="w-4 h-4 shrink-0" />
                                {label}
                            </button>
                        ))}
                    </div>

                    {/* Active child component */}
                    <div>
                        {activeTab === 'mobile'
                            ? <ChangeMobile candidateId={activeEntityId} />
                            : <ChangeEmail candidateId={activeEntityId} />
                        }
                    </div>
                </div>
            </FormCard>
        </EntityGuard>
    );
};

export default ChangeContact;