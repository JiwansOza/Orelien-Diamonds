"use client";

export function PhotoFileInput() {
  return (
    <label>Photo file
      <input type="file" name="photo" required accept="image/jpeg,image/png,image/webp"
        onChange={({ currentTarget }) => {
          const file = currentTarget.files?.[0];
          currentTarget.setCustomValidity(file && file.size > 8 * 1024 * 1024 ? "Choose a photo up to 8 MB." : "");
        }} />
    </label>
  );
}
