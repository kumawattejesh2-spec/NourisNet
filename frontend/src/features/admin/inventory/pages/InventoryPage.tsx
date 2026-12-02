import { useState, useEffect } from "react";
import { Plus, AlertCircle, Check, Boxes } from "lucide-react";
import { apiRequest } from "../../../../api/client";
import { useToast } from "../../../../app/ToastContext";
import { PageTransition, NourishLoader } from "../../../../components/motion/MotionPrimitives";

export function InventoryPage() {
  const { showToast } = useToast();
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: "", category: "Grains", quantity: 100, unit: "kg", reorderLevel: 25 });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editQty, setEditQty] = useState(0);

  useEffect(() => {
    loadInventory();
  }, []);

  const loadInventory = async () => {
    try {
      const res = await apiRequest<{ success: boolean; data: { items: any[] } }>("/inventory");
      if (res.data?.items) setItems(res.data.items);
    } catch (e: any) {
      showToast(e?.message || "Failed to load inventory", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest("/inventory", {
        method: "POST",
        body: JSON.stringify(form)
      });
      showToast(`${form.name} added to inventory.`, "success");
      setShowAdd(false);
      setForm({ name: "", category: "Grains", quantity: 100, unit: "kg", reorderLevel: 25 });
      loadInventory();
    } catch (err: any) {
      showToast(err?.message || "Failed to add inventory item", "error");
    }
  };

  const handleUpdateStock = async (id: string) => {
    try {
      await apiRequest(`/inventory/${id}/stock`, {
        method: "PUT",
        body: JSON.stringify({ quantity: editQty })
      });
      showToast("Stock level updated.", "success");
      setEditingId(null);
      loadInventory();
    } catch (err: any) {
      showToast(err?.message || "Failed to update stock", "error");
    }
  };

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#245B45]">STOCKS & INGREDIENTS</p>
          <h1 className="font-['Manrope'] font-extrabold text-2xl sm:text-3xl text-[#173D30] mt-1">
            Mess Inventory Management
          </h1>
          <p className="text-sm text-[#5F6F66] mt-1">
            Monitor ingredient levels, reorder alerts, and daily kitchen stock.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAdd(s => !s)}
          className="inline-flex items-center gap-2 bg-[#245B45] hover:bg-[#173D30] text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition self-start"
        >
          <Plus size={15} /> {showAdd ? "Close Form" : "Add Ingredient"}
        </button>
      </div>

      {showAdd && (
        <form
          onSubmit={handleAdd}
          className="bg-white border border-[#E2EAE3] rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end"
        >
          <label className="block space-y-1 lg:col-span-2">
            <span className="text-xs font-semibold text-[#26352D]">Ingredient Name</span>
            <input
              type="text"
              required
              placeholder="e.g. Mustard Seeds"
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2 border border-[#D4DFD6] rounded-xl text-xs"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[#26352D]">Category</span>
            <input
              type="text"
              required
              placeholder="e.g. Spices"
              value={form.category}
              onChange={e => setForm({ ...form, category: e.target.value })}
              className="w-full px-3 py-2 border border-[#D4DFD6] rounded-xl text-xs"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[#26352D]">Quantity</span>
            <input
              type="number"
              min={0}
              required
              value={form.quantity}
              onChange={e => setForm({ ...form, quantity: Number(e.target.value) })}
              className="w-full px-3 py-2 border border-[#D4DFD6] rounded-xl text-xs"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[#26352D]">Unit</span>
            <input
              type="text"
              required
              placeholder="kg or L"
              value={form.unit}
              onChange={e => setForm({ ...form, unit: e.target.value })}
              className="w-full px-3 py-2 border border-[#D4DFD6] rounded-xl text-xs"
            />
          </label>
          <div className="flex gap-2 items-end">
            <label className="block space-y-1 flex-1">
              <span className="text-xs font-semibold text-[#26352D]">Reorder</span>
              <input
                type="number"
                min={0}
                required
                value={form.reorderLevel}
                onChange={e => setForm({ ...form, reorderLevel: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-[#D4DFD6] rounded-xl text-xs"
              />
            </label>
            <button
              type="submit"
              className="bg-[#245B45] hover:bg-[#173D30] text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition"
            >
              Save
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <NourishLoader label="Loading mess inventory..." />
      ) : items.length === 0 ? (
        <div className="bg-white border border-dashed border-[#CBD8CE] rounded-2xl p-10 text-center">
          <Boxes size={28} className="mx-auto text-[#7B8E82] mb-2" />
          <h3 className="font-bold text-base text-[#173D30]">No inventory items yet</h3>
          <p className="text-sm text-[#5F6F66] mt-1">Add kitchen ingredients to track stock and reorder alerts.</p>
        </div>
      ) : (
        <div className="bg-white border border-[#E2EAE3] rounded-2xl overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs min-w-[640px]">
            <thead>
              <tr className="bg-[#FAF9F5] border-b border-[#E2EAE3] text-[#5F6F66] uppercase tracking-wider text-[10px]">
                <th className="py-3 px-4 font-bold">Ingredient</th>
                <th className="py-3 px-4 font-bold">Category</th>
                <th className="py-3 px-4 font-bold">Current Stock</th>
                <th className="py-3 px-4 font-bold">Reorder Level</th>
                <th className="py-3 px-4 font-bold">Status</th>
                <th className="py-3 px-4 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F4F0]">
              {items.map(item => {
                const isLow = item.quantity <= item.reorderLevel;
                return (
                  <tr key={item.id} className="hover:bg-[#FAF9F5]/60 transition-colors">
                    <td className="py-3 px-4 font-bold text-[#173D30]">{item.name}</td>
                    <td className="py-3 px-4 text-[#5F6F66]">{item.category}</td>
                    <td className="py-3 px-4 font-bold text-[#173D30]">
                      {editingId === item.id ? (
                        <div className="inline-flex items-center gap-1.5">
                          <input
                            type="number"
                            min={0}
                            value={editQty}
                            onChange={e => setEditQty(Number(e.target.value))}
                            className="w-20 px-2 py-1 border border-[#D4DFD6] rounded-lg text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => handleUpdateStock(item.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#245B45] text-white rounded-lg text-xs font-semibold"
                          >
                            <Check size={12} /> Save
                          </button>
                        </div>
                      ) : (
                        <>
                          {item.quantity} {item.unit}
                        </>
                      )}
                    </td>
                    <td className="py-3 px-4 text-[#5F6F66]">
                      {item.reorderLevel} {item.unit}
                    </td>
                    <td className="py-3 px-4">
                      {isLow ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200 text-[11px] font-semibold">
                          <AlertCircle size={12} /> Low Stock
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#EAF2E9] text-[#245B45] text-[11px] font-semibold">
                          Adequate
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(item.id);
                          setEditQty(item.quantity);
                        }}
                        className="text-xs font-bold text-[#245B45] hover:underline"
                      >
                        Update
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </PageTransition>
  );
}
