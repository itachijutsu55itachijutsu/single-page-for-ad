import ItemCard from "./ItemCard.jsx";

export default function ItemList({ items, loading, error, query, onDelete }) {
  if (loading) {
    return <div className="state-block">Loading…</div>;
  }

  if (error) {
    return <div className="state-block">{error}</div>;
  }

  if (items.length === 0) {
    return (
      <div className="state-block">
        {query ? `No results for "${query}".` : "Nothing uploaded yet."}
      </div>
    );
  }

  return (
    <div className="grid">
      {items.map((item) => (
        <ItemCard key={item._id} item={item} onDelete={onDelete} />
      ))}
    </div>
  );
}
