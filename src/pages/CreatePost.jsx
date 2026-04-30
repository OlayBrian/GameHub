import { useState } from "react";
import { supabase } from "../supabaseClient";
import { useNavigate } from "react-router-dom";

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
    <div>
      <h1>Create Post</h1>
      <input
        type="text"
        placeholder="Title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <textarea
        placeholder="Body (optional)"
        value={body}
        onChange={(e) => setBody(e.target.value)}
      />
      <select value={flag} onChange={(e) => setFlag(e.target.value)}>
        <option value="">No Flag</option>
        <option value="Question">Question</option>
        <option value="Opinion">Opinion</option>
        <option value="Discussion">Discussion</option>
        <option value="News">News</option>
      </select>
      <input
        type="file"
        accept="image/jpeg, image/png"
        onChange={(e) => setImageFile(e.target.files[0])}
      />
      <p>Or enter an image URL:</p>
      <input
        type="text"
        placeholder="Image URL (optional)"
        value={imageUrl}
        onChange={(e) => setImageUrl(e.target.value)}
      />
      <input
        type="text"
        placeholder="Video URL (optional, YouTube or other)"
        value={videoUrl}
        onChange={(e) => setVideoUrl(e.target.value)}
      />
      <input
        type="text"
        placeholder="Repost ID (optional)"
        value={repostId}
        onChange={(e) => setRepostId(e.target.value)}
      />
      <button onClick={handleSubmit}>Create Post</button>
    </div>
  );
}

export default CreatePost;
