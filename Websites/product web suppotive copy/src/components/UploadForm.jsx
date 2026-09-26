import { useState } from "react";
import { compressImage } from "../compressImage.js";

export default function UploadForm({ onCreate, onClose }) {
  const [name, setName] = useState("");
  const [preview, setPreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file.");
      return;
    }

    try {
      setError("");
      const dataUrl = await compressImage(file);
      setPreview(dataUrl);
    } catch (err) {
      setError(err.message || "Could not process that image.");
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim()) {
      setError("Give it a name.");
      return;
    }
    if (!preview) {
      setError("Choose an image.");
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      await onCreate({ name: name.trim(), image: preview });
      setName("");
      setPreview(null);
      onClose();
    } catch (err) {
      setError(err.message || "Upload failed. Try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="upload-card" onSubmit={handleSubmit}>
      <div className="upload-row">
        <label className="picker">
          {preview ? (
            <img src={preview} alt="Selected preview" />
          ) : (
            <span aria-hidden="true">+</span>
          )}
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            aria-label="Choose an image"
          />
        </label>

        <input
          className="name-input"
          type="text"
          placeholder="Name"
          value={name}
          maxLength={60}
          onChange={(e) => setName(e.target.value)}
          autoFocus
        />
      </div>

      {error && <p className="form-error">{error}</p>}

      <div className="form-buttons">
        <button
          type="button"
          className="cancel-btn"
          onClick={onClose}
          disabled={submitting}
        >
          Cancel
        </button>
        <button className="submit-btn" type="submit" disabled={submitting}>
          {submitting ? "Uploading…" : "Add to board"}
        </button>
      </div>
    </form>
  );
}
