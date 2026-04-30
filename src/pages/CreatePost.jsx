import { useState } from "react";
import { supabase } from "../supabaseClient";
import { useNavigate } from "react-router-dom";

function CreatePost() {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();

    const {
      data: { user },
    } = await supabase.auth.getUser();
    console.log("User:", user);

    const { data, error } = await supabase.from("posts").insert([
      {
        title,
        body,
        image_url: imageUrl,
        upvotes: 0,
        user_id: user.id,
      },
    ]);

    console.log("Data:", data);
    console.log("Error:", error);

    if (error) {
      console.error(error);
    } else {
      navigate("/");
    }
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
      <input
        type="text"
        placeholder="Image URL (optional)"
        value={imageUrl}
        onChange={(e) => setImageUrl(e.target.value)}
      />
      <button onClick={handleSubmit}>Create Post</button>
    </div>
  );
}

export default CreatePost;
