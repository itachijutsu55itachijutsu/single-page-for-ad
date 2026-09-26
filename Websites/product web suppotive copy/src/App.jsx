import { useEffect, useMemo, useState } from "react";
import SearchBar from "./components/SearchBar.jsx";
import UploadForm from "./components/UploadForm.jsx";
import ItemList from "./components/ItemList.jsx";
import { getItems, createItem, deleteItem } from "./api.js";

export default function App() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    getItems()
      .then(setItems)
      .catch((err) => setError(err.message || "Could not load uploads."))
      .finally(() => setLoading(false));
  }, []);

  async function handleCreate({ name, image }) {
    const item = await createItem({ name, image });
    setItems((prev) => [item, ...prev]);
  }

  async function handleDelete(id) {
    const prev = items;
    setItems((current) => current.filter((item) => item._id !== id));
    try {
      await deleteItem(id);
    } catch (err) {
      setItems(prev); // roll back if the delete failed
    }
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) => item.name.toLowerCase().includes(q));
  }, [items, query]);

  return (
    <div className="page">
      <header className="profile">
        <div className="profile-avatar">
          {items[0] ? <img src={items[0].image} alt="" /> : "P"}
        </div>
        <h1 className="profile-name">PicBoard</h1>
        <p className="profile-tagline">Upload a picture, give it a name</p>
        <p className="profile-count">
          {items.length} {items.length === 1 ? "upload" : "uploads"}
        </p>
      </header>

      <SearchBar value={query} onChange={setQuery} />

      {showForm ? (
        <UploadForm onCreate={handleCreate} onClose={() => setShowForm(false)} />
      ) : (
        <button
          type="button"
          className="add-tile"
          onClick={() => setShowForm(true)}
        >
          <span aria-hidden="true">+</span> Add a photo
        </button>
      )}

      <ItemList
        items={filtered}
        loading={loading}
        error={error}
        query={query}
        onDelete={handleDelete}
      />

      <p className="footer-note">Built with the MERN stack</p>
    </div>
  );
}
