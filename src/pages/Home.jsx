import Navbar from "../components/NavBar.jsx";
import { useState, useEffect } from "react";
import { supabase } from "../supabaseClient";

function Home() {
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    fetchPosts();
  }, []);

  async function fetchPosts() {
    const { data, error } = await supabase
      .from("posts")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error(error);
    } else {
      setPosts(data);
    }
  }

  return (
    <>
      <div>
        {posts.map((post) => (
          <div key={post.id}>
            <h2>{post.title}</h2>
            <p>{post.created_at}</p>
            <p>Upvotes: {post.upvotes}</p>
          </div>
        ))}
      </div>
    </>
  );
}

export default Home;
