import React, { useState, useEffect } from "react";
import {
  Plus,
  List,
  ShoppingBag, // New Icon for Orders
  Upload,
  Trash2,
  UtensilsCrossed,
} from "lucide-react";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Orders from "../Orders/Orders"; // Import your Orders component

const AdminPanel = () => {
  const url = "http://localhost:4000";

  const [menu, setMenu] = useState("add");
  const [list, setList] = useState([]);
  const [image, setImage] = useState(false);
  const [data, setData] = useState({
    name: "",
    description: "",
    price: "",
    category: "Salad",
  });

  const fetchList = async () => {
    try {
      const response = await axios.get(`${url}/api/food/list`);
      if (response.data.success) setList(response.data.data);
    } catch (error) {
      toast.error("Error fetching food list");
    }
  };

  const onSubmitHandler = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("name", data.name);
    formData.append("description", data.description);
    formData.append("price", Number(data.price));
    formData.append("category", data.category);
    formData.append("image", image);

    try {
      const response = await axios.post(`${url}/api/food/add`, formData);
      if (response.data.success) {
        setData({ name: "", description: "", price: "", category: "Salad" });
        setImage(false);
        toast.success(response.data.message);
      }
    } catch (error) {
      toast.error("Failed to add item. Check server connection.");
    }
  };

  const removeFood = async (foodId) => {
    try {
      const response = await axios.post(`${url}/api/food/remove`, {
        id: foodId,
      });
      await fetchList();
      toast.success("Item removed successfully");
    } catch (error) {
      toast.error("Error removing item");
    }
  };

  useEffect(() => {
    fetchList();
  }, []);

  return (
    <div className="flex min-h-screen bg-[#f8f9fa] font-sans text-[#202124]">
      <ToastContainer />

      {/* Sidebar - Google Style */}
      <div className="w-72 bg-white border-r border-gray-200 flex flex-col pt-8">
        <div className="px-8 mb-10 flex items-center gap-2">
          <UtensilsCrossed className="text-orange-600" size={28} />
          <h1 className="text-xl font-google font-bold tracking-tight">
            Food Admin
          </h1>
        </div>

        <nav className="flex-1 px-4 space-y-2">
          <button
            onClick={() => setMenu("add")}
            className={`w-full flex items-center gap-4 px-6 py-3.5 rounded-full transition-all ${menu === "add" ? "bg-orange-50 text-orange-700 shadow-sm" : "text-gray-600 hover:bg-gray-100"}`}
          >
            <Plus size={20} /> <span className="font-medium">Add New Dish</span>
          </button>

          <button
            onClick={() => {
              setMenu("list");
              fetchList();
            }}
            className={`w-full flex items-center gap-4 px-6 py-3.5 rounded-full transition-all ${menu === "list" ? "bg-orange-50 text-orange-700 shadow-sm" : "text-gray-600 hover:bg-gray-100"}`}
          >
            <List size={20} /> <span className="font-medium">Manage Menu</span>
          </button>

          {/* NEW ORDERS BUTTON */}
          <button
            onClick={() => setMenu("orders")}
            className={`w-full flex items-center gap-4 px-6 py-3.5 rounded-full transition-all ${menu === "orders" ? "bg-orange-50 text-orange-700 shadow-sm" : "text-gray-600 hover:bg-gray-100"}`}
          >
            <ShoppingBag size={20} />{" "}
            <span className="font-medium">Orders</span>
          </button>
        </nav>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 p-12 overflow-y-auto">
        {menu === "add" && (
          <div className="max-w-2xl mx-auto">
            {/* ... (Existing Form Code) ... */}
            <header className="mb-10">
              <h2 className="text-3xl font-bold mb-2">Publish a Dish</h2>
              <p className="text-gray-500">
                Add a new item to your global food menu.
              </p>
            </header>
            <form
              onSubmit={onSubmitHandler}
              className="bg-white p-10 rounded-3xl border border-gray-100 shadow-sm space-y-8"
            >
              <div className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-gray-200 rounded-2xl hover:border-orange-300 transition-colors bg-gray-50/50">
                <p className="text-sm font-medium text-gray-500 mb-4">
                  Display Image
                </p>
                <label
                  htmlFor="image"
                  className="relative cursor-pointer group"
                >
                  <div className="w-40 h-40 bg-white rounded-2xl flex items-center justify-center shadow-inner overflow-hidden border border-gray-100">
                    {image ? (
                      <img
                        src={URL.createObjectURL(image)}
                        alt="Preview"
                        className="w-full h-full object-cover animate-in fade-in duration-500"
                      />
                    ) : (
                      <Upload
                        size={32}
                        className="text-gray-300 group-hover:text-orange-400 transition-colors"
                      />
                    )}
                  </div>
                  <input
                    onChange={(e) => setImage(e.target.files[0])}
                    type="file"
                    id="image"
                    hidden
                    required
                  />
                </label>
              </div>
              <div className="grid gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-semibold ml-1">
                    Dish Name
                  </label>
                  <input
                    className="w-full p-4 bg-gray-50 border-none rounded-xl focus:ring-2 ring-orange-100 outline-none transition-all placeholder:text-gray-400"
                    onChange={(e) =>
                      setData((prev) => ({ ...prev, name: e.target.value }))
                    }
                    value={data.name}
                    type="text"
                    placeholder="e.g. Paneer Butter Masala"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold ml-1">
                    Description
                  </label>
                  <textarea
                    className="w-full p-4 bg-gray-50 border-none rounded-xl focus:ring-2 ring-orange-100 outline-none transition-all h-32 resize-none"
                    onChange={(e) =>
                      setData((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                    value={data.description}
                    placeholder="Describe the flavors..."
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold ml-1">
                      Category
                    </label>
                    <select
                      className="w-full p-4 bg-gray-50 border-none rounded-xl outline-none"
                      onChange={(e) =>
                        setData((prev) => ({
                          ...prev,
                          category: e.target.value,
                        }))
                      }
                    >
                      <option value="Salad">Salad</option>
                      <option value="Rolls">Rolls</option>
                      <option value="Deserts">Deserts</option>
                      <option value="Sandwich">Sandwich</option>
                      <option value="Main Course">Main Course</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold ml-1">
                      Price ($)
                    </label>
                    <input
                      className="w-full p-4 bg-gray-50 border-none rounded-xl outline-none"
                      onChange={(e) =>
                        setData((prev) => ({ ...prev, price: e.target.value }))
                      }
                      value={data.price}
                      type="Number"
                      placeholder="20"
                      required
                    />
                  </div>
                </div>
              </div>
              <button
                type="submit"
                className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-orange-100 transition-all transform active:scale-[0.98]"
              >
                Add Item to Menu
              </button>
            </form>
          </div>
        )}

        {menu === "list" && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* ... (Existing List Code) ... */}
            <header className="mb-10">
              <h2 className="text-3xl font-bold mb-2">Menu Inventory</h2>
              <p className="text-gray-500">
                You currently have {list.length} active dishes.
              </p>
            </header>
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead className="bg-gray-50/50 text-gray-500 text-sm uppercase tracking-wider">
                  <tr>
                    <th className="px-8 py-5">Preview</th>
                    <th className="px-8 py-5">Name</th>
                    <th className="px-8 py-5">Category</th>
                    <th className="px-8 py-5">Price</th>
                    <th className="px-8 py-5 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {list.map((item, index) => (
                    <tr
                      key={index}
                      className="hover:bg-gray-50/30 transition-colors group"
                    >
                      <td className="px-8 py-4">
                        <img
                          src={`${url}/images/` + item.image}
                          alt=""
                          className="w-14 h-14 rounded-xl object-cover"
                        />
                      </td>
                      <td className="px-8 py-4 font-bold text-gray-700">
                        {item.name}
                      </td>
                      <td className="px-8 py-4 text-gray-500 font-medium">
                        <span className="bg-gray-100 px-3 py-1 rounded-full text-xs">
                          {item.category}
                        </span>
                      </td>
                      <td className="px-8 py-4 text-orange-600 font-bold">
                        ${item.price}
                      </td>
                      <td className="px-8 py-4 text-center">
                        <button
                          onClick={() => removeFood(item._id)}
                          className="p-3 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-full"
                        >
                          <Trash2 size={20} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* NEW CONDITIONAL RENDERING FOR ORDERS */}
        {menu === "orders" && <Orders url={url} />}
      </main>
    </div>
  );
};

export default AdminPanel;
