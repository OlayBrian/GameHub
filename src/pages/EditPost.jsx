import { useState, useEffect } from "react";
import { supabase } from "../supabaseClient";
import { useParams, useNavigate } from "react-router-dom";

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
    <div>
      <h1>Edit Post</h1>
      <input
        type="text"
        placeholder="Title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <textarea
        placeholder="Body"
        value={body}
        onChange={(e) => setBody(e.target.value)}
      />
      <input
        type="text"
        placeholder="Image URL (optional)"
        value={imageUrl}
        onChange={(e) => setImageUrl(e.target.value)}
      />
      <input
        type="file"
        accept="image/jpeg, image/png"
        onChange={(e) => setImageFile(e.target.files[0])}
      />
      <p>Or enter an image URL:</p>
      <button onClick={handleUpdate}>Save Changes</button>
      <button onClick={() => navigate(`/post/${id}`)}>Cancel</button>
    </div>
  );
}

export default EditPost;
