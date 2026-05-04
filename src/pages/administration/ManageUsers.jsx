import React, { useState, useEffect } from "react";
import { Plus } from "lucide-react";

import InputSelectDynamic from "../../components/base/InputSelectDynamic";
import InputText from "../../components/base/InputText";
import FilteredTableComponent from "../../components/base/FilteredTableComponent";
import FormCard from "../../components/base/FormCard";
import Button from "../../components/base/Button";

const ManageUsers = () => {
  const [userType, setUserType] = useState("");
  const [showModal, setShowModal] = useState(false);

  const [users, setUsers] = useState([
    {
      id: 1,
      userName: "Admin User",
      mobile: "9876543210",
      email: "admin@test.com",
      district: "Mumbai",
      status: "Active",
      type: "1",
      typeName: "Admin",
    },
  ]);

  const [filteredUsers, setFilteredUsers] = useState(users);

  const [formData, setFormData] = useState({
    userName: "",
    mobile: "",
    email: "",
    district: "",
  });

  const userTypeOptions = [
    { value: "1", label: "Admin" },
    { value: "2", label: "Operator" },
    { value: "3", label: "Viewer" },
  ];

  const districtOptions = [
    { value: "Mumbai", label: "Mumbai" },
    { value: "Pune", label: "Pune" },
    { value: "Nagpur", label: "Nagpur" },
  ];

  useEffect(() => {
    if (!userType) {
      setFilteredUsers(users);
    } else {
      const filtered = users.filter((u) => u.type === userType);
      setFilteredUsers(filtered);
    }
  }, [userType, users]);

  const openAddUser = () => {
    setFormData({
      userName: "",
      mobile: "",
      email: "",
      district: "",
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
  };

  const handleChange = (name, value) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const saveUser = () => {
    if (!formData.userName || !formData.mobile || !formData.email || !formData.district) {
      alert("Please fill all required fields");
      return;
    }

    const selectedType = userType || "1";
    const typeLabel =
      userTypeOptions.find((t) => t.value === selectedType)?.label || "Admin";

    const newUser = {
      id: Date.now(),
      userName: formData.userName,
      mobile: formData.mobile,
      email: formData.email,
      district: formData.district,
      status: "Active",
      type: selectedType,
      typeName: typeLabel,
    };

    setUsers((prev) => [...prev, newUser]);
    setShowModal(false);
  };

  const sendSMS = (user) => {
    alert("SMS sent to " + user.mobile);
  };

  const editUser = (user) => {
    setFormData({
      userName: user.userName,
      mobile: user.mobile,
      email: user.email,
      district: user.district,
    });
    setShowModal(true);
  };

  const toggleUser = (id) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === id
          ? { ...u, status: u.status === "Active" ? "Inactive" : "Active" }
          : u
      )
    );
  };

  const tableData = filteredUsers.map((u) => ({
    ...u,
    smsButton: (
      <button
        onClick={() => sendSMS(u)}
        disabled={u.status !== "Active"}
        className={`px-3 py-1 rounded text-sm ${
          u.status === "Active"
            ? "bg-yellow-400 hover:bg-yellow-500"
            : "bg-gray-300 cursor-not-allowed"
        }`}
      >
        Send SMS
      </button>
    ),
    editButton: (
      <button
        onClick={() => editUser(u)}
        disabled={u.status !== "Active"}
        className={`px-3 py-1 rounded text-sm text-white ${
          u.status === "Active"
            ? "bg-blue-500 hover:bg-blue-600"
            : "bg-gray-300 cursor-not-allowed"
        }`}
      >
        Edit
      </button>
    ),
    actionButton: (
      <button
        onClick={() => toggleUser(u.id)}
        className={`px-3 py-1 rounded text-sm text-white ${
          u.status === "Active"
            ? "bg-red-500 hover:bg-red-600"
            : "bg-green-500 hover:bg-green-600"
        }`}
      >
        {u.status === "Active" ? "Deactivate" : "Activate"}
      </button>
    ),
  }));

  const columns = [
    { key: "smsButton", header: "Send SMS" },
    { key: "editButton", header: "Edit" },
    { key: "actionButton", header: "Activate / Deactivate" },
    { key: "userName", header: "User Name" },
    { key: "mobile", header: "Mobile Number" },
    { key: "email", header: "E-Mail ID" },
    { key: "district", header: "District" },
    { key: "typeName", header: "User Type" },
    { key: "status", header: "Status" },
  ];

  return (
    <div className="p-4">

      {/* CSS Fix to move Show Entries right */}
      <style>
        {`
        .dataTables_wrapper .dataTables_length {
          float: right !important;
          margin-left: auto !important;
        }

        .dataTables_wrapper .dataTables_filter {
          float: right !important;
        }

        .dt-buttons {
          float: left !important;
        }
        `}
      </style>

      <FormCard title="Manage Users">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <InputSelectDynamic
            label="User Type"
            name="userType"
            value={userType}
            onChange={(value) => setUserType(value)}
            options={userTypeOptions}
            placeholder="Select User Type"
          />

          <div className="flex items-end">
            <Button icon={<Plus size={16} />} variant="success" onClick={openAddUser}>
              Add New User
            </Button>
          </div>
        </div>

        <div className="mb-2">
          <p className="text-red-500 text-sm">
            <b>Note :</b> To Send Login ID and Password on Registered Mobile
            Number, Click On 'Send SMS' Button.
          </p>
        </div>

        

        <FilteredTableComponent
          title=""
          data={tableData}
          columns={columns}
          searchable
          sortable
          exportable={true}
          showExcel={true}
          showPDF={true}
          maxHeight="200px"
        />
      </FormCard>

     {showModal && (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
    <div
      className="fixed inset-0 bg-black/40 backdrop-blur-sm"
      onClick={closeModal}
    />

    <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">

      {/* Header (same as Notifications page) */}
      <div
        className="flex items-center justify-between px-6 py-4"
        style={{ background: "linear-gradient(90deg,#f5a623 0%,#e07b00 100%)" }}
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-black/20 rounded-lg flex items-center justify-center">
            <Plus size={18} color="#fff" />
          </div>

          <div>
            <div className="text-white font-bold text-base leading-tight">
              Add / Edit Users
            </div>
            <div className="text-white/80 text-xs">
              All fields marked * are mandatory
            </div>
          </div>
        </div>

        <button
          onClick={closeModal}
          className="w-8 h-8 bg-black/20 hover:bg-black/30 rounded-lg flex items-center justify-center text-white"
        >
          ✕
        </button>
      </div>

      {/* Body */}
      <div className="overflow-y-auto px-6 py-6">

        <div className="grid grid-cols-3 gap-6 mb-4">
          <InputText
            label="User Name *"
            value={formData.userName}
            onChange={(val) => handleChange("userName", val)}
          />

          <InputText
            label="User Mobile Number *"
            value={formData.mobile}
            onChange={(val) => handleChange("mobile", val)}
          />

          <InputText
            label="User E-Mail ID *"
            value={formData.email}
            onChange={(val) => handleChange("email", val)}
          />
        </div>

        <div className="grid grid-cols-3 gap-6">
          <InputSelectDynamic
            label="District *"
            value={formData.district}
            onChange={(val) => handleChange("district", val)}
            options={districtOptions}
            placeholder="Select"
          />
        </div>
      </div>

      {/* Footer (same style as notifications page) */}
      <div className="flex justify-center gap-4 px-6 py-4 border-t border-gray-100 bg-gray-50">
        <button
          onClick={saveUser}
          className="inline-flex items-center gap-2 px-8 py-2 bg-green-500 hover:bg-green-600 text-white text-sm font-semibold rounded-lg transition"
        >
          Save
        </button>

        <button
          onClick={closeModal}
          className="px-8 py-2 bg-gray-400 hover:bg-gray-500 text-white text-sm font-medium rounded-lg transition"
        >
          Cancel
        </button>
      </div>
    </div>
  </div>
)}
    </div>
  );
};

export default ManageUsers;