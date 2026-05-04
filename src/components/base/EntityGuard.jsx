// Wrap any form page with this.
// Shows a placeholder until an entity is loaded.
// Self-managed roles clear instantly on login.

import { useAuth } from '../../hooks/AuthProvider';
import { useEntity } from '../../hooks/EntityProvider';
import { Loader2, UserSearch } from 'lucide-react';

export default function EntityGuard({ children, requiredEntityType }) {
    const { user } = useAuth();
    const { isEntityLoaded, activeEntityType, loading } = useEntity();

    const requiredTypes = requiredEntityType
        ? Array.isArray(requiredEntityType)
            ? requiredEntityType
            : [requiredEntityType]
        : null;

    // Loading own profile (candidate/staff/college auto-load on login)
    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-20 text-gray-400 gap-3">
                <Loader2 className="w-8 h-8 animate-spin" />
                <p className="text-sm">Loading profile...</p>
            </div>
        );
    }

    // Wrong entity type loaded (e.g. admin loaded a staff but this page is for candidates)
    const typeMismatch = requiredTypes && isEntityLoaded && !requiredTypes.includes(activeEntityType);
    const typeLabel = requiredTypes?.join(' or ');

    if (!isEntityLoaded || typeMismatch) {
        return (
            <div className="flex flex-col items-center justify-center py-20 text-gray-400 gap-3">
                <UserSearch className="w-10 h-10" />
                <p className="text-sm font-medium text-gray-500">
                    {user?.role === 'admin'
                        ? typeMismatch
                            ? `This page requires a ${typeLabel}. Please load a ${typeLabel} using the search above.`
                            : `Please load a ${typeLabel ?? 'record'} using the search above.`
                        : 'Unable to load your profile. Please try logging in again.'}
                </p>
            </div>
        );
    }

    return children;
}