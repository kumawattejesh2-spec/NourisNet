import { useState, useEffect } from "react";
import { Users, Search, ShieldCheck, UserCheck, UserX } from "lucide-react";
import { apiRequest } from "../../../../api/client";

export function UsermanagementPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const res = await apiRequest<{ success: boolean; data: { users: any[] } }>("/admin/users");
      if (res.data?.users) setUsers(res.data.users);
    } catch (e) {
      console.error(e);
    }
  };

  const toggleStatus = async (id: string) => {
    try {
      await apiRequest(`/admin/users/${id}/toggle`, { method: "PUT" });
      loadUsers();
    } catch {
      alert("Failed to toggle status");
    }
  };

  const filtered = users.filter(u => {
    if (filter !== "all" && u.role !== filter) return false;
    if (search && !u.name.toLowerCase().includes(search.toLowerCase()) && !u.email.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "14px" }}>
        <div>
          <p className="eyebrow" style={{ color: "var(--green)", fontWeight: 700 }}>PLATFORM ADMINISTRATION</p>
          <h1 style={{ fontSize: "24px", margin: "4px 0" }}>User Management</h1>
          <p className="muted" style={{ fontSize: "14px" }}>Manage registered student accounts, mess administrators, and role permissions.</p>
        </div>

        <div style={{ display: "flex", gap: "10px" }}>
          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ padding: "8px 12px", border: "1px solid #d1d5db", borderRadius: "8px", fontSize: "13px" }}
          />
          <select value={filter} onChange={e => setFilter(e.target.value)} style={{ padding: "8px 12px", border: "1px solid #d1d5db", borderRadius: "8px", fontSize: "13px" }}>
            <option value="all">All Roles</option>
            <option value="student">Students</option>
            <option value="mess_admin">Mess Admins</option>
            <option value="super_admin">Super Admins</option>
          </select>
        </div>
      </div>

      <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: "12px", overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: "13px" }}>
          <thead>
            <tr style={{ background: "#f9fafb", borderBottom: "1px solid #e5e7eb" }}>
              <th style={{ padding: "12px 16px" }}>User</th>
              <th style={{ padding: "12px 16px" }}>Role</th>
              <th style={{ padding: "12px 16px" }}>Student ID / Course</th>
              <th style={{ padding: "12px 16px" }}>Status</th>
              <th style={{ padding: "12px 16px", textAlign: "right" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(u => (
              <tr key={u.id} style={{ borderBottom: "1px solid #f3f4f6" }}>
                <td style={{ padding: "12px 16px" }}>
                  <b style={{ display: "block" }}>{u.name}</b>
                  <small style={{ color: "var(--muted)" }}>{u.email}</small>
                </td>
                <td style={{ padding: "12px 16px" }}>
                  <span style={{ fontSize: "11px", fontWeight: 700, textTransform: "uppercase", padding: "3px 8px", borderRadius: "4px", background: u.role === "student" ? "#ecfdf5" : u.role === "mess_admin" ? "#eff6ff" : "#fdf2f8", color: u.role === "student" ? "#059669" : u.role === "mess_admin" ? "#2563eb" : "#db2777" }}>
                    {u.role.replace("_", " ")}
                  </span>
                </td>
                <td style={{ padding: "12px 16px", color: "var(--muted)" }}>
                  {u.studentId || "-"} {u.course ? "· " + u.course : ""}
                </td>
                <td style={{ padding: "12px 16px" }}>
                  <span style={{ fontSize: "12px", color: u.isActive ? "#16a34a" : "#dc2626", fontWeight: 600 }}>
                    {u.isActive ? "Active" : "Disabled"}
                  </span>
                </td>
                <td style={{ padding: "12px 16px", textAlign: "right" }}>
                  <button
                    onClick={() => toggleStatus(u.id)}
                    style={{ background: "none", border: "none", color: u.isActive ? "#dc2626" : "#16a34a", cursor: "pointer", fontWeight: 600, fontSize: "12px" }}
                  >
                    {u.isActive ? "Deactivate" : "Activate"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
