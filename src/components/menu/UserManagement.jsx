import React, { useState, useEffect, useCallback } from 'react';
import PropTypes from 'prop-types';
import userApi from '../../api/services/menu/userApi';
import usertypeApi from '../../api/services/menu/usertypeApi';

/**
 * UserManagement
 * Shows the current user's usertype assignments and allows assigning /
 * removing usertypes. The primary usertype cannot be removed.
 *
 * Expects userId from a parent or auth context — no internal user switcher.
 */
const UserManagement = ({ userId }) => {
  const [assignedUsertypes, setAssignedUsertypes]   = useState([]);
  const [allUsertypes, setAllUsertypes]             = useState([]);
  const [selectedUsertypeID, setSelectedUsertypeID] = useState('');
  const [loading, setLoading]                       = useState(false);
  const [message, setMessage]                       = useState('');

  // ── Refresh the assigned list without touching allUsertypes ──────────────
  const refreshAssigned = useCallback(async () => {
    const res = await userApi.getUserUsertypes(userId);
    if (res.success) setAssignedUsertypes(res.data ?? []);
    return res;
  }, [userId]);

  // ── Initial load: both lists in parallel ─────────────────────────────────
  useEffect(() => {
    if (!userId) return;

    let cancelled = false;

    const fetchData = async () => {
      setLoading(true);
      setMessage('');
      try {
        const [assignedRes, allRes] = await Promise.all([
          userApi.getUserUsertypes(userId),
          usertypeApi.getAll(),
        ]);
        if (cancelled) return;
        if (assignedRes.success) setAssignedUsertypes(assignedRes.data ?? []);
        if (allRes.success)      setAllUsertypes(allRes.data ?? []);
      } catch (err) {
        if (!cancelled) setMessage('Error loading data: ' + (err.message ?? 'Unknown error'));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchData();
    return () => { cancelled = true; };
  }, [userId]);

  // ── Assign ────────────────────────────────────────────────────────────────
  const handleAssignUsertype = async () => {
    if (!selectedUsertypeID) return;
    try {
      const res = await userApi.assignUsertype(userId, parseInt(selectedUsertypeID, 10));
      setMessage(res.data?.message ?? (res.success ? 'Assigned' : 'Failed'));
      if (res.success) {
        setSelectedUsertypeID('');
        await refreshAssigned();
      }
    } catch (err) {
      setMessage('Error assigning usertype: ' + (err.message ?? 'Unknown error'));
    }
  };

  // ── Remove ────────────────────────────────────────────────────────────────
  const handleRemoveUsertype = async (usertypeID) => {
    try {
      const res = await userApi.removeUsertype(userId, usertypeID);
      setMessage(res.data?.message ?? (res.success ? 'Removed' : 'Failed'));
      if (res.success) {
        await refreshAssigned();
      }
    } catch (err) {
      setMessage('Error removing usertype: ' + (err.message ?? 'Unknown error'));
    }
  };

  // ── Dropdown options: exclude already-assigned usertypes ─────────────────
  const availableUsertypes = allUsertypes.filter(
    (ut) => !assignedUsertypes.some((a) => a.usertypeID === ut.usertypeID),
  );

  return (
    <div className="user-management">
      <h2>My Usertype Assignments</h2>

      {loading && <p>Loading...</p>}

      <h4>Assigned Usertypes</h4>
      <ul className="assigned-roles">
        {assignedUsertypes.map((ut) => (
          <li key={ut.usertypeID}>
            <span className={`role-badge ${ut.isPrimary ? 'primary' : ''}`}>
              {ut.usertypeName}
            </span>
            {ut.isPrimary && (
              <span className="primary-label">PRIMARY USERTYPE</span>
            )}
            <span className="assigned-date">
              Assigned: {new Date(ut.assignedDate).toLocaleDateString()}
            </span>
            {!ut.isPrimary && (
              <button onClick={() => handleRemoveUsertype(ut.usertypeID)}>
                Remove Usertype
              </button>
            )}
          </li>
        ))}
      </ul>

      <h4>Assign a Usertype</h4>
      <select
        value={selectedUsertypeID}
        onChange={(e) => setSelectedUsertypeID(e.target.value)}
      >
        <option value="">-- Select Usertype --</option>
        {availableUsertypes.map((ut) => (
          <option key={ut.usertypeID} value={ut.usertypeID}>
            {ut.usertypeName}
          </option>
        ))}
      </select>
      <button onClick={handleAssignUsertype}>Assign Usertype</button>

      {message && <p className="message">{message}</p>}
    </div>
  );
};

UserManagement.propTypes = {
  userId: PropTypes.number.isRequired,
};

export default UserManagement;
