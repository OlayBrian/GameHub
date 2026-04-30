import { useState, useEffect } from "react";
import { supabase } from "../supabaseClient";
import { useParams, useNavigate } from "react-router-dom";

function Posts() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPost();
    fetchComments();
    getUser();
  }, []);

  async function getUser() {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    setUser(user);
  }

  async function fetchPost() {
    setLoading(true);
    const { data, error } = await supabase
      .from("posts")
      .select("*")
      .eq("id", id)
      .single();

    if (error) console.error(error);
    else setPost(data);
    setLoading(false);
  }

  async function fetchComments() {
    const { data, error } = await supabase
      .from("comments")
      .select("*, profiles(profile_name)")
      .eq("post_id", id)
      .order("created_at", { ascending: true });

    if (error) console.error(error);
    else setComments(data);
  }

  async function handleUpvote() {
    const { error } = await supabase
      .from("posts")
      .update({ upvotes: post.upvotes + 1 })
      .eq("id", id);

    if (error) console.error(error);
    else setPost({ ...post, upvotes: post.upvotes + 1 });
  }

  async function handleDelete() {
    const { error } = await supabase.from("posts").delete().eq("id", id);

    if (error) console.error(error);
    else navigate("/");
  }

  async function handleComment(e) {
    e.preventDefault();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { error } = await supabase.from("comments").insert([
      {
        post_id: id,
        user_id: user.id,
        body: newComment,
      },
    ]);

    if (error) console.error(error);
    else {
      setNewComment("");
      fetchComments();
    }
  }

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <h1>{post.title}</h1>
      <p>{post.body}</p>
      {post.image_url && <img src={post.image_url} alt="post" width="500" />}
      <p>Upvotes: {post.upvotes}</p>
      <button onClick={handleUpvote}>Upvote</button>

      {user && user.id === post.user_id && (
        <>
          <button onClick={() => navigate(`/edit/${id}`)}>Edit</button>
          <button onClick={handleDelete}>Delete</button>
        </>
      )}
      {post.video_url && (
        <iframe
          width="560"
          height="315"
          src={post.video_url.replace("watch?v=", "embed/")}
          allowFullScreen
        />
      )}
      <h2>Comments</h2>
      {comments.map((comment) => (
        <div key={comment.id}>
          <p>
            <strong>{comment.profiles?.profile_name}</strong>: {comment.body}
          </p>
        </div>
      ))}

      {user && (
        <div>
          <textarea
            placeholder="Add a comment..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
          />
          <button onClick={handleComment}>Post Comment</button>
        </div>
      )}
    </div>
  );
}

export default Posts;
