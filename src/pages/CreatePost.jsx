import { useState } from "react";
import { supabase } from "../supabaseClient";
import { useNavigate } from "react-router-dom";
import "./CreatePost.css";

function CreatePost() {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const navigate = useNavigate();
  const [flag, setFlag] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [videoUrl, setVideoUrl] = useState("");
  const [repostId, setRepostId] = useState("");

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

  async function handleSubmit(e) {
    e.preventDefault();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    let uploadedUrl = imageUrl;

    if (imageFile) {
      uploadedUrl = await handleImageUpload(imageFile);
    }

    const { error } = await supabase.from("posts").insert([
      {
        title,
        body,
        image_url: uploadedUrl,
        upvotes: 0,
        user_id: user.id,
        flag,
        video_url: videoUrl,
        repost_id: repostId || null,
      },
    ]);

    if (error) console.error(error);
    else navigate("/");
  }

  return (
    <div className="create-post-page">
      <div className="create-post-header">
        <h1>Create Post</h1>
        <p className="create-post-subtitle">
          Share a thought, question, repost, or media with the community.
        </p>
      </div>

      <div className="create-post-card">
        <form className="create-post-form" onSubmit={handleSubmit}>
          <div className="create-post-field">
            <label htmlFor="post-title">Title</label>
            <input
              id="post-title"
              type="text"
              placeholder="Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="create-post-field">
            <label htmlFor="post-body">Body</label>
            <textarea
              id="post-body"
              placeholder="Body (optional)"
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
          </div>

          <div className="create-post-field">
            <label htmlFor="post-flag">Post Type</label>
            <select
              id="post-flag"
              value={flag}
              onChange={(e) => setFlag(e.target.value)}
            >
              <option value="">No Flag</option>
              <option value="Question">Question</option>
              <option value="Opinion">Opinion</option>
              <option value="Discussion">Discussion</option>
              <option value="News">News</option>
            </select>
          </div>

          <div className="create-post-field">
            <label htmlFor="post-file">Upload Image</label>
            <input
              id="post-file"
              type="file"
              accept="image/jpeg, image/png"
              onChange={(e) => setImageFile(e.target.files[0])}
            />
          </div>

          <div className="create-post-field">
            <label htmlFor="post-image-url">Image URL</label>
            <p className="create-post-helper">Or paste an image URL instead.</p>
            <input
              id="post-image-url"
              type="text"
              placeholder="Image URL (optional)"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
            />
          </div>

          <div className="create-post-field">
            <label htmlFor="post-video-url">Video URL</label>
            <input
              id="post-video-url"
              type="text"
              placeholder="Video URL (optional, YouTube or other)"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
            />
          </div>

          <div className="create-post-field">
            <label htmlFor="post-repost-id">Repost ID</label>
            <input
              id="post-repost-id"
              type="text"
              placeholder="Repost ID (optional)"
              value={repostId}
              onChange={(e) => setRepostId(e.target.value)}
            />
          </div>

          <div className="create-post-actions">
            <button type="submit">Create Post</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreatePost;
