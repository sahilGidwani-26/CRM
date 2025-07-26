// src/pages/InventoryPage.tsx
import { AuthContext } from "@/contexts/AuthContext";
import { useState, useCallback, useMemo, useEffect, useContext } from "react";

// Define the InventoryItem interface
interface InventoryItem {
  id: string;
  name: string;
  sku: string; // Stock Keeping Unit
  quantity: number;
  location: string;
  price: number;
  category: string;
  description?: string;
  lastUpdated: string; // ISO 8601 string
  createdAt: string;
}

const API_BASE_URL = "http://localhost:5000/api/inventory";

export default function InventoryPage() {
  const { token, subdomain } = useContext(AuthContext);

  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([]);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [showForm, setShowForm] = useState<boolean>(false);

  // Filter and Search States
  const [filterLocation, setFilterLocation] = useState<string | "All">("All");
  const [filterCategory, setFilterCategory] = useState<string | "All">("All");
  const [searchTerm, setSearchTerm] = useState<string>("");

  // Form States
  const [itemName, setItemName] = useState("");
  const [itemSku, setItemSku] = useState("");
  const [itemQuantity, setItemQuantity] = useState<string>("");
  const [itemLocation, setItemLocation] = useState("");
  const [itemPrice, setItemPrice] = useState<string>("");
  const [itemCategory, setItemCategory] = useState("");
  const [itemDescription, setItemDescription] = useState("");

  const mockLocations = [
    "Warehouse A",
    "Warehouse B",
    "Store Front",
    "Back Room",
  ];
  const mockCategories = [
    "Networking",
    "Components",
    "Storage",
    "Peripherals",
    "Consumables",
    "Software",
  ];

  // Fetch inventory items on mount
  useEffect(() => {
    const fetchInventoryItems = async () => {
      try {
        const response = await fetch(API_BASE_URL, {
          headers: { Authorization: `Bearer ${token}`, "x-tenant-subdomain": subdomain },
        });
        if (!response.ok) throw new Error("Failed to fetch inventory items");
        const data: InventoryItem[] = await response.json();
        setInventoryItems(data);
      } catch (error) {
        console.error("Error fetching inventory items:", error);
      }
    };
    fetchInventoryItems();
  }, []);

  // Populate form when editing
  useEffect(() => {
    if (editingItem) {
      setItemName(editingItem.name);
      setItemSku(editingItem.sku);
      setItemQuantity(editingItem.quantity.toString());
      setItemLocation(editingItem.location);
      setItemPrice(editingItem.price.toString());
      setItemCategory(editingItem.category);
      setItemDescription(editingItem.description || "");
      setShowForm(true);
    } else {
      setItemName("");
      setItemSku("");
      setItemQuantity("");
      setItemLocation("");
      setItemPrice("");
      setItemCategory("");
      setItemDescription("");
    }
  }, [editingItem]);

  const handleCloseForm = () => {
    setEditingItem(null);
    setShowForm(false);
  };

  const handleSubmitItem = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (
        !itemName.trim() ||
        !itemSku.trim() ||
        !itemQuantity.trim() ||
        !itemLocation.trim() ||
        !itemPrice.trim()
      ) {
        alert("Name, SKU, Quantity, Location, and Price are required.");
        return;
      }
      const quantityNum = parseInt(itemQuantity, 10);
      const priceNum = parseFloat(itemPrice);
      if (isNaN(quantityNum) || quantityNum < 0) {
        alert("Quantity must be a non-negative integer.");
        return;
      }
      if (isNaN(priceNum) || priceNum < 0) {
        alert("Price must be a non-negative number.");
        return;
      }
      const itemData = {
        name: itemName,
        sku: itemSku,
        quantity: quantityNum,
        location: itemLocation,
        price: priceNum,
        category: itemCategory,
        description: itemDescription,
      };
      try {
        const url = editingItem
          ? `${API_BASE_URL}/${editingItem.id}`
          : API_BASE_URL;
        const method = editingItem ? "PUT" : "POST";
        const response = await fetch(url, {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(itemData),
        });
        if (!response.ok) throw new Error("Failed to save item");
        const savedItem: InventoryItem = await response.json();
        if (editingItem) {
          setInventoryItems((prev) =>
            prev.map((i) => (i.id === savedItem.id ? savedItem : i))
          );
        } else {
          setInventoryItems((prev) => [savedItem, ...prev]);
        }
        handleCloseForm();
      } catch (error) {
        console.error("Error saving item:", error);
        alert("Failed to save item.");
      }
    },
    [
      editingItem,
      itemName,
      itemSku,
      itemQuantity,
      itemLocation,
      itemPrice,
      itemCategory,
      itemDescription,
    ]
  );

  const handleDeleteItem = useCallback(
    async (id: string) => {
      if (
        window.confirm("Are you sure you want to delete this inventory item?")
      ) {
        try {
          const response = await fetch(`${API_BASE_URL}/${id}`, {
            method: "DELETE",
          });
          if (!response.ok) throw new Error("Failed to delete");
          setInventoryItems((prev) => prev.filter((i) => i.id !== id));
          if (editingItem?.id === id) {
            handleCloseForm();
          }
        } catch (error) {
          console.error("Error deleting item:", error);
          alert("Failed to delete item.");
        }
      }
    },
    [editingItem]
  );

  const filteredAndSearchedItems = useMemo(() => {
    let result = inventoryItems;

    if (filterLocation !== "All") {
      result = result.filter((item) => item.location === filterLocation);
    }
    if (filterCategory !== "All") {
      result = result.filter((item) => item.category === filterCategory);
    }
    if (searchTerm.trim()) {
      const lowerCaseSearchTerm = searchTerm.toLowerCase();
      result = result.filter(
        (item) =>
          item.name.toLowerCase().includes(lowerCaseSearchTerm) ||
          item.sku.toLowerCase().includes(lowerCaseSearchTerm) ||
          item.description?.toLowerCase().includes(lowerCaseSearchTerm)
      );
    }

    return result.sort((a, b) => {
      if (a.quantity !== b.quantity) return a.quantity - b.quantity;
      const nameCompare = a.name.localeCompare(b.name);
      if (nameCompare !== 0) return nameCompare;
      const lastUpdatedA = new Date(a.lastUpdated || a.createdAt).getTime();
      const lastUpdatedB = new Date(b.lastUpdated || b.createdAt).getTime();
      return lastUpdatedB - lastUpdatedA;
    });
  }, [inventoryItems, filterLocation, filterCategory, searchTerm]);

  // Reusable styles
  const inputStyle =
    "w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-gray-900";
  const labelStyle = "block text-sm font-medium text-gray-700 mb-1";
  const primaryButton =
    "inline-flex items-center justify-center rounded-md text-sm font-medium h-10 px-6 bg-gray-900 text-white hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-2";
  const secondaryButton =
    "inline-flex items-center justify-center rounded-md text-sm font-medium h-10 px-4 bg-gray-200 text-gray-800 hover:bg-gray-300";

  return (
    <div className="min-h-screen bg-white p-4 sm:p-6 lg:p-8 font-sans text-gray-900">
      <header className="flex justify-between items-center mb-8 pb-4 border-b">
        <h1 className="text-2xl font-bold text-gray-800">
          Inventory Management
        </h1>
      </header>
      <div className="max-w-full mx-auto">
        {/* Filters and Actions */}
        <div className="mb-8 flex flex-wrap gap-4 items-end">
          <div className="flex-1 min-w-[200px]">
            <label htmlFor="search" className={labelStyle}>
              Search Items
            </label>
            <input
              type="text"
              id="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by name, SKU..."
              className={inputStyle}
            />
          </div>
          <div className="min-w-[160px]">
            <label htmlFor="filterLocation" className={labelStyle}>
              Location
            </label>
            <select
              id="filterLocation"
              value={filterLocation}
              onChange={(e) =>
                setFilterLocation(e.target.value as string | "All")
              }
              className={inputStyle}
            >
              <option value="All">All Locations</option>
              {mockLocations.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>
          <div className="min-w-[160px]">
            <label htmlFor="filterCategory" className={labelStyle}>
              Category
            </label>
            <select
              id="filterCategory"
              value={filterCategory}
              onChange={(e) =>
                setFilterCategory(e.target.value as string | "All")
              }
              className={inputStyle}
            >
              <option value="All">All Categories</option>
              {mockCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => {
                setFilterLocation("All");
                setFilterCategory("All");
                setSearchTerm("");
              }}
              className={secondaryButton}
            >
              Clear Filters
            </button>
            <button
              onClick={() => {
                setEditingItem(null);
                setShowForm(true);
              }}
              className={primaryButton}
            >
              Add New Item
            </button>
          </div>
        </div>

        {/* Form Modal */}
        {showForm && (
          <div className="overflow-y-auto overflow-x-hidden fixed top-0 right-0 left-0 z-50 flex justify-center items-center w-full md:inset-0 h-full max-h-full bg-gray-900/10">
            <div className="relative p-4 w-full max-w-3xl max-h-full">
              {/* Modal content */}
              <div className="relative bg-white rounded-lg shadow-sm">
                {/* Modal header */}
                <div className="flex items-center justify-between p-4 md:p-5 border-b rounded-t">
                  <h3 className="text-xl font-semibold text-gray-900">
                    {editingItem ? "Edit Inventory Item" : "Add Inventory Item"}
                  </h3>
                  <button
                    type="button"
                    onClick={handleCloseForm}
                    className="text-gray-400 bg-transparent hover:bg-gray-200 hover:text-gray-900 rounded-lg text-sm w-8 h-8 ms-auto inline-flex justify-center items-center"
                  >
                    <svg
                      className="w-3 h-3"
                      aria-hidden="true"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 14 14"
                    >
                      <path
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="m1 1 6 6m0 0 6 6M7 7l6-6M7 7l-6 6"
                      />
                    </svg>
                    <span className="sr-only">Close modal</span>
                  </button>
                </div>
                {/* Modal body */}
                <form onSubmit={handleSubmitItem} className="p-4 md:p-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="itemName" className={labelStyle}>
                        Item Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        id="itemName"
                        value={itemName}
                        onChange={(e) => setItemName(e.target.value)}
                        placeholder="e.g., Network Switch"
                        className={inputStyle}
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="itemSku" className={labelStyle}>
                        SKU <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        id="itemSku"
                        value={itemSku}
                        onChange={(e) => setItemSku(e.target.value)}
                        placeholder="e.g., NET-SW-001"
                        className={inputStyle}
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="itemQuantity" className={labelStyle}>
                        Quantity <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="number"
                        id="itemQuantity"
                        value={itemQuantity}
                        onChange={(e) => setItemQuantity(e.target.value)}
                        placeholder="e.g., 100"
                        className={inputStyle}
                        required
                        min="0"
                      />
                    </div>
                    <div>
                      <label htmlFor="itemPrice" className={labelStyle}>
                        Unit Price ($) <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="number"
                        id="itemPrice"
                        value={itemPrice}
                        onChange={(e) => setItemPrice(e.target.value)}
                        placeholder="e.g., 250.00"
                        className={inputStyle}
                        step="0.01"
                        required
                        min="0"
                      />
                    </div>
                    <div>
                      <label htmlFor="itemLocation" className={labelStyle}>
                        Location <span className="text-red-500">*</span>
                      </label>
                      <select
                        id="itemLocation"
                        value={itemLocation}
                        onChange={(e) => setItemLocation(e.target.value)}
                        className={inputStyle}
                        required
                      >
                        <option value="">Select Location</option>
                        {mockLocations.map((loc) => (
                          <option key={loc} value={loc}>
                            {loc}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="itemCategory" className={labelStyle}>
                        Category
                      </label>
                      <select
                        id="itemCategory"
                        value={itemCategory}
                        onChange={(e) => setItemCategory(e.target.value)}
                        className={inputStyle}
                      >
                        <option value="">Select Category</option>
                        {mockCategories.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="md:col-span-2">
                      <label htmlFor="itemDescription" className={labelStyle}>
                        Description
                      </label>
                      <textarea
                        id="itemDescription"
                        value={itemDescription}
                        onChange={(e) => setItemDescription(e.target.value)}
                        placeholder="Provide a detailed description..."
                        className={`${inputStyle} min-h-[80px]`}
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
                    <button
                      type="button"
                      onClick={handleCloseForm}
                      className={secondaryButton}
                    >
                      Cancel
                    </button>
                    <button type="submit" className={primaryButton}>
                      {editingItem ? "Update Item" : "Add Item"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* List */}
        <h2 className="text-xl font-bold text-gray-800 mb-4">Inventory List</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredAndSearchedItems.length === 0 ? (
            <div className="col-span-full text-center text-gray-500 py-16 border-2 border-dashed border-gray-200 rounded-lg">
              <p className="text-xl font-semibold mb-2">
                No inventory items found!
              </p>
              <p>Adjust your filters or add a new item.</p>
            </div>
          ) : (
            filteredAndSearchedItems.map((item) => (
              <div
                key={item.id}
                className={`bg-white border border-gray-200 rounded-lg shadow-sm p-5 flex flex-col transition-all hover:shadow-md ${editingItem?.id === item.id ? "ring-2 ring-gray-900" : ""
                  }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-md font-bold text-gray-900 pr-2">
                    {item.name}
                  </h3>
                  <span
                    className={`px-2 py-0.5 text-xs font-semibold rounded-full ${item.quantity <= 5
                        ? "bg-red-100 text-red-800"
                        : item.quantity <= 20
                          ? "bg-orange-100 text-orange-800"
                          : "bg-green-100 text-green-800"
                      }`}
                  >
                    Qty: {item.quantity}
                  </span>
                </div>
                <p className="text-gray-600 mb-2 text-sm">
                  SKU: <strong>{item.sku}</strong>
                </p>
                <p className="text-gray-600 mb-2 text-sm flex-grow">
                  {item.description || "No description provided."}
                </p>
                <div className="text-xs text-gray-500 mb-4">
                  <p>
                    <strong>Location:</strong> {item.location}
                  </p>
                  <p>
                    <strong>Category:</strong> {item.category || "N/A"}
                  </p>
                  <p>
                    <strong>Last Updated:</strong>{" "}
                    {new Date(
                      item.lastUpdated || item.createdAt
                    ).toLocaleDateString("en-US", { timeZone: "UTC" })}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 justify-between items-center mt-auto pt-3 border-t">
                  <span className="text-lg font-bold text-gray-900">
                    ${item.price.toFixed(2)}
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setEditingItem(item)}
                      className="h-8 px-3 text-xs bg-gray-100 hover:bg-gray-200 rounded-md"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteItem(item.id)}
                      className="h-8 px-3 text-xs bg-red-100 text-red-700 hover:bg-red-200 rounded-md"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
