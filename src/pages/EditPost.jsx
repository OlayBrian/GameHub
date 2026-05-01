import { useState, useEffect } from "react";
import { supabase } from "../supabaseClient";
import { useParams, useNavigate } from "react-router-dom";
import "./EditPost.css";

function EditPost() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [imageFile, setImageFile] = useState(null);

  useEffect(() => {
    fetchPost();
  }, []);

  async function fetchPost() {
    const { data, error } = await supabase
      .from("posts")
      .select("*")
      .eq("id", id)
      .single();

    if (error) console.error(error);
    else {
      setTitle(data.title);
      setBody(data.body);
      setImageUrl(data.image_url || "");
    }
  }

  async function handleImageUpload(file) {
    const fileExt = file.name.split(".").pop();
    const fileName = `${Math.random()}.${fileExt}`;

    const { error } = await supabase.storage
      .from("images")
      .upload(fileName, file);

    if (error) {
      console.error(error);
      return null;
    }

    const { data } = supabase.storage.from("images").getPublicUrl(fileName);

    return data.publicUrl;
  }

  async function handleUpdate(e) {
    e.preventDefault();

    let uploadedUrl = imageUrl;

    if (imageFile) {
      uploadedUrl = await handleImageUpload(imageFile);
    }

    const { error } = await supabase
      .from("posts")
      .update({
        title,
        body,
        image_url: uploadedUrl,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);

    if (error) console.error(error);
    else navigate(`/post/${id}`);
  }

  return (
    <div className="edit-post-page">
      <div className="edit-post-header">
        <h1>Edit Post</h1>
        <p className="edit-post-subtitle">
          Update your post details and save the latest version.
        </p>
      </div>

      <div className="edit-post-card">
        <form className="edit-post-form" onSubmit={handleUpdate}>
          <div className="edit-post-field">
            <label htmlFor="edit-post-title">Title</label>
            <input
              id="edit-post-title"
              type="text"
              placeholder="Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="edit-post-field">
            <label htmlFor="edit-post-body">Body</label>
            <textarea
              id="edit-post-body"
              placeholder="Body"
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
          </div>

          <div className="edit-post-field">
            <label htmlFor="edit-post-image-url">Image URL</label>
            <input
              id="edit-post-image-url"
              type="text"
              placeholder="Image URL (optional)"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
            />
          </div>

          <div className="edit-post-field">
            <label htmlFor="edit-post-file">Upload New Image</label>
            <p className="edit-post-helper">Or replace it by uploading a new file.</p>
            <input
              id="edit-post-file"
              type="file"
              accept="image/jpeg, image/png"
              onChange={(e) => setImageFile(e.target.files[0])}
            />
          </div>

          <div className="edit-post-actions">
            <button type="submit">Save Changes</button>
            <button
              className="edit-post-cancel"
              type="button"
              onClick={() => navigate(`/post/${id}`)}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditPost;
