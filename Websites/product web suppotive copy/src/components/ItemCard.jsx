export default function ItemCard({ item, onDelete }) {
  return (
    <div className="item-card">
      <button
        className="item-delete"
        onClick={() => onDelete(item._id)}
        aria-label={`Delete ${item.name}`}
        title="Delete"
        type="button"
      >
        ×
      </button>
      <div className="item-image-wrap">
        <img src={item.image} alt={item.name} />
      </div>
      <div className="item-name-banner">{item.name}</div>
    </div>
  );
}
