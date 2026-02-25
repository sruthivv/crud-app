"use client";

import { useState, useEffect } from "react";
import axios from "axios";

interface ApiObject {
  id: string;
  name: string;
  data: Record<string, any> | null;
}

interface Item {
  id: string;
  name: string;
  data: string;
}

export default function Home() {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Item | null>(null);
  const [formData, setFormData] = useState({ name: "", data: "" });
  const [operationLoading, setOperationLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await axios.get<ApiObject[]>("/api/objects");
      const data = response.data;

      const mappedItems: Item[] = data.map((obj) => ({
        id: obj.id,
        name: obj.name,
        data: obj.data
          ? Object.entries(obj.data)
            .map(([k, v]) => `${k}: ${v}`)
            .join(", ")
          : "No details available",
      }));

      setItems(mappedItems);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDelete = async (id: string | number) => {
    if (!confirm("Are you sure you want to delete this item?")) return;

    setOperationLoading(true);
    try {
      const response = await axios.delete(`/api/objects/${id}`);
      if (response.status === 200 || response.status === 204) {
        setItems(items.filter((item) => item.id !== id));
      } else {
        alert("Failed to delete item. It might be a protected system object.");
      }
    } catch (error) {
      console.error("Error deleting item:", error);
      alert("Error deleting item. Check console for details.");
    } finally {
      setOperationLoading(false);
    }
  };

  const handleOpenModal = (item?: Item) => {
    if (item) {
      setEditingItem(item);
      setFormData({ name: item.name, data: item.data });
    } else {
      setEditingItem(null);
      setFormData({ name: "", data: "" });
    }
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setOperationLoading(true);

    try {
      const isEditing = !!editingItem;
      const url = isEditing
        ? `/api/objects/${editingItem.id}`
        : "/api/objects";

      const payload = {
        name: formData.name,
        data: { description: formData.data },
      };

      const response = isEditing
        ? await axios.put<ApiObject>(url, payload)
        : await axios.post<ApiObject>(url, payload);

      if (response.status === 200 || response.status === 201) {
        const savedItem = response.data;
        const mappedItem: Item = {
          id: savedItem.id,
          name: savedItem.name,
          data: savedItem.data
            ? Object.entries(savedItem.data).map(([k, v]) => `${k}: ${v}`).join(", ")
            : "No details available",
        };

        if (isEditing) {
          setItems(items.map((i) => (i.id === editingItem.id ? mappedItem : i)));
        } else {
          setItems([mappedItem, ...items]);
        }
        setIsModalOpen(false);
      } else {
        alert("Failed to save item.");
      }
    } catch (error) {
      console.error("Error saving item:", error);
      alert("Error saving item. Check console for details.");
    } finally {
      setOperationLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="sm:flex sm:items-center">
          <div className="sm:flex-auto">
            <h1 className="text-2xl font-semibold text-gray-900">Items Catalog</h1>
            <p className="mt-2 text-sm text-gray-700">
              Manage items via the RESTful API Challenge. Supporting Add, Edit, and Delete.
            </p>
          </div>
          <div className="mt-4 sm:ml-16 sm:mt-0 sm:flex-none">
            <button
              onClick={() => handleOpenModal()}
              type="button"
              className="block rounded-md bg-indigo-600 px-3 py-2 text-center text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 transition-all duration-200"
            >
              Add item
            </button>
          </div>
        </div>

        <div className="mt-8 flow-root">
          <div className="-mx-4 -my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
            <div className="inline-block min-w-full py-2 align-middle sm:px-6 lg:px-8">
              <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 sm:rounded-lg bg-white">
                {loading ? (
                  <div className="flex justify-center items-center py-20">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
                  </div>
                ) : (
                  <table className="min-w-full divide-y divide-gray-300">
                    <thead className="bg-gray-50">
                      <tr>
                        <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">ID</th>
                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Name</th>
                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Data</th>
                        <th scope="col" className="relative py-3.5 pl-3 pr-4 sm:pr-6">
                          <span className="sr-only">Actions</span>
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {items.map((item) => (
                        <tr key={item.id} className="hover:bg-gray-50 transition-colors duration-150">
                          <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-500 sm:pl-6">
                            {item.id}
                          </td>
                          <td className="px-3 py-4 text-sm font-medium text-gray-900 max-w-xs truncate">{item.name}</td>
                          <td className="px-3 py-4 text-sm text-gray-500">{item.data}</td>
                          <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6 space-x-4">
                            <button
                              onClick={() => handleOpenModal(item)}
                              className="text-indigo-600 hover:text-indigo-900 font-semibold underline decoration-transparent hover:decoration-indigo-900 transition-all"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDelete(item.id)}
                              className="text-red-600 hover:text-red-900 font-semibold underline decoration-transparent hover:decoration-red-900 transition-all"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-gray-500/75 backdrop-blur-sm transition-opacity"
            onClick={() => !operationLoading && setIsModalOpen(false)}
            aria-hidden="true"
          />

          {/* Modal Container */}
          <div className="flex min-h-full items-center justify-center p-4 text-center sm:p-0">
            <div className="relative transform overflow-hidden rounded-xl bg-white text-left shadow-2xl transition-all sm:my-8 sm:w-full sm:max-w-lg">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-8 sm:pb-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold text-gray-900">
                    {editingItem ? "Edit Item" : "Add New Item"}
                  </h3>
                  <button
                    onClick={() => setIsModalOpen(false)}
                    className="text-gray-400 hover:text-gray-500 transition-colors"
                  >
                    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                <form onSubmit={handleSave} className="space-y-5">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Name</label>
                    <input
                      type="text"
                      required
                      className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm text-sm p-3 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all outline-none border"
                      placeholder="e.g. MacBook Pro 16"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Data (Details)</label>
                    <textarea
                      required
                      className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm text-sm p-3 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all outline-none border h-32 resize-none"
                      placeholder="e.g. Color: Space Gray, Capacity: 1TB"
                      value={formData.data}
                      onChange={(e) => setFormData({ ...formData, data: e.target.value })}
                    />
                  </div>
                  <div className="mt-8 flex flex-col sm:flex-row-reverse gap-3">
                    <button
                      type="submit"
                      disabled={operationLoading}
                      className="inline-flex w-full sm:w-auto justify-center rounded-lg bg-indigo-600 px-6 py-2.5 text-sm font-bold text-white shadow-md hover:bg-indigo-700 hover:shadow-lg disabled:bg-indigo-300 transition-all duration-200 active:scale-95"
                    >
                      {operationLoading ? (
                        <span className="flex items-center">
                          <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          Saving...
                        </span>
                      ) : (editingItem ? "Update Item" : "Create Item")}
                    </button>
                    <button
                      type="button"
                      disabled={operationLoading}
                      onClick={() => setIsModalOpen(false)}
                      className="inline-flex w-full sm:w-auto justify-center rounded-lg bg-white px-6 py-2.5 text-sm font-bold text-gray-700 shadow-sm border border-gray-300 hover:bg-gray-50 transition-all duration-200"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {operationLoading && !isModalOpen && (
        <div className="fixed bottom-6 right-6 bg-white shadow-2xl rounded-xl p-4 border border-gray-100 flex items-center space-x-3 animate-slide-up">
          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-indigo-600"></div>
          <span className="text-sm font-bold text-gray-800">Processing operation...</span>
        </div>
      )}
    </div>
  );
}
