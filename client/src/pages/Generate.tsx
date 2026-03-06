import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import {
  colorSchemes,
  // dummyThumbnails,
  type AspectRatio,
  type IThumbnail,
  type ThumbnailStyle,
} from "../assets/assets";
import SoftBackdrop from "../components/SoftBackdrop";
import AspectRatioSelector from "../components/AspectRatioSelector";
import StyleSelector from "../components/StyleSelector";
import ColorSchemeSelector from "../components/ColorSchemeSelector";
import PreviewPanel from "../components/PreviewPanel";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";
import api from "../config/api";

const Generate = () => {
  const { id } = useParams();

  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();

  const [title, setTitle] = useState("");
  const [additionalDetails, setAdditionalDetails] = useState("");
  const [thumbnail, setThumbnail] = useState<IThumbnail | null>(null);
  const [loading, setLoading] = useState(false);

  const [aspectRatio, setAspectRatio] = useState<AspectRatio>("16:9");
  const [colorSchemeId, setColorSchemeId] = useState<string>(
    colorSchemes[0].id,
  );
  const [style, setStyle] = useState<ThumbnailStyle>("Bold & Graphic");

  const [styleDropdownOpen, setStyleDropdownOpen] = useState(false);

  const handleGenerate = async () => {
    // TODO: implement API call for generating thumbnails
    if (!isLoggedIn) return toast.error("Please Login to generate thumbnails");
    if (!title.trim()) return toast.error("Title is required");
    setLoading(true);

    const api_payload = {
      title,
      prompt: additionalDetails,
      style,
      aspect_ratio: aspectRatio,
      color_scheme: colorSchemeId,
      text_overlay: true,
    };

    const { data } = await api.post("/api/thumbnail/generate", api_payload);
    if (data.thumbnail) {
      navigate("/generate/" + data.thumbnail._id);
      toast.success(data.message);
    }
  };

  const fetchThumbnail = async () => {
    try {
      const { data } = await api.get(`/api/user/thumbnail/${id}`);
      setThumbnail(data?.thumbnail as IThumbnail);
      setLoading(!data?.thumbnail?.image_url);
      setAdditionalDetails(data?.thumbnail.user_prompt);
      setTitle(data?.thumbnail?.title);
      setColorSchemeId(data?.thumbnail?.color_scheme);
      setAspectRatio(data?.thumbnail?.aspect_ratio);
      setStyle(data?.thumbnail?.style);
    } catch (error: any) {
      console.log(error);
      toast.error(error?.response?.data?.message || error.message);
    }
    // if (id) {
    //   const found = dummyThumbnails.find((t) => t._id === id);
    //   if (found) {
    //     setThumbnail(found);
    //     setTitle(found.title);
    //     setAdditionalDetails(found.user_prompt || "");
    //     setColorSchemeId(found.color_scheme || colorSchemes[0].id);
    //     setStyle(found.style);
    //     setAspectRatio(found.aspect_ratio || "16:9");
    //   } else {
    //     setThumbnail(null);
    //   }
    //   setLoading(false);
    // }
  };

  useEffect(() => {
    if (isLoggedIn && id) {
      fetchThumbnail();
    }
    if (id && loading && isLoggedIn) {
      const interval = setInterval(() => {
        fetchThumbnail();
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [id, loading, isLoggedIn]);

  useEffect(() => {
    if (!id && thumbnail) {
      setThumbnail(null);
    }
  }, [pathname]);
  return (
    <>
      <SoftBackdrop />
      <div className="pt-20 min-h-screen">
        <main className="max-w-5xl mx-auto px-4 py-10">
          <div className="grid lg:grid-cols-[350px_1fr] gap-6">
            {/* LEFT PANEL */}
            <div className="space-y-5">
              <div className="p-5 rounded-xl bg-white/10 border border-white/20 shadow-lg space-y-5">
                <h2 className="text-lg font-semibold text-zinc-100">
                  {id ? "Thumbnail Details" : "Create Your Thumbnail"}
                </h2>
                <p className="text-sm text-zinc-400">
                  {id
                    ? "Preview and details of your generated thumbnail"
                    : "Describe your vision and let AI bring it to life"}
                </p>

                {/* Title Input */}
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Title or Topic
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    maxLength={100}
                    placeholder="e.g., 10 Tips for Better Sleep"
                    className="w-full px-3 py-2.5 rounded-md border border-white/20 bg-black/30 text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-pink-500 transition"
                    disabled={!!id} // disable editing if viewing existing thumbnail
                  />
                  <div className="flex justify-end text-xs text-zinc-400 mt-1">
                    {title.length}/100
                  </div>
                </div>

                {/* AspectRatioSelector */}
                <AspectRatioSelector
                  value={aspectRatio}
                  onChange={setAspectRatio}
                />

                {/* StyleSelector */}
                <StyleSelector
                  value={style}
                  onChange={setStyle}
                  isOpen={styleDropdownOpen}
                  setIsOpen={setStyleDropdownOpen}
                />

                {/* ColorSchemeSelector */}
                <ColorSchemeSelector
                  value={colorSchemeId}
                  onChange={setColorSchemeId}
                />

                {/* Details */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium">
                    Additional Prompts{" "}
                    <span className="text-zinc-400 text-xs">(optional)</span>
                  </label>
                  <textarea
                    value={additionalDetails}
                    onChange={(e) => setAdditionalDetails(e.target.value)}
                    rows={3}
                    placeholder="Add any specific elements, mood, style preference..."
                    className="w-full px-3 py-2.5 rounded-md border border-white/20 bg-black/30 text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-pink-500 transition"
                    disabled={!!id} // disable editing if viewing existing thumbnail
                  ></textarea>
                  <div className="flex justify-end text-xs text-zinc-400">
                    {additionalDetails.length}/300
                  </div>
                </div>

                {/* Button */}
                {!id && (
                  <button
                    onClick={handleGenerate}
                    className="w-full py-2.5 rounded-md font-medium text-white bg-gradient-to-b from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 transition disabled:cursor-not-allowed"
                  >
                    {loading ? "Generating..." : "Generate Thumbnail"}
                  </button>
                )}
              </div>
            </div>

            {/* RIGHT PANEL */}
            <div>
              <div className="p-6 rounded-2xl bg-white/8 border border-white/10 shadow-xl">
                <h2 className="text-lg font-semibold text-zinc-100">Preview</h2>
                <PreviewPanel
                  thumbnail={thumbnail}
                  isLoading={loading}
                  aspectRatio={aspectRatio}
                />
              </div>
            </div>
          </div>
        </main>
      </div>
    </>
  );
};

export default Generate;
