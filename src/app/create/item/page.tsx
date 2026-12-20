"use client";

import { ChangeEvent, FormEvent, Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ImagePlus, X } from "lucide-react";
import { ListingDetailView } from "@/components/ListingDetailView";
import {
  CATEGORIES,
  DEFAULT_LOCATION,
  STORAGE_BUCKET,
} from "@/lib/constants";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";

const CreateItemForm = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedCategory = searchParams.get("category") ?? "";

  const [title, setTitle] = useState<string>("");
  const [category, setCategory] = useState<string>(
    CATEGORIES.includes(preselectedCategory) ? preselectedCategory : ""
  );
  const [price, setPrice] = useState<string>("");
  const [location, setLocation] = useState<string>(DEFAULT_LOCATION);
  const [sellerEmail, setSellerEmail] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (imagePreviewUrl) {
        URL.revokeObjectURL(imagePreviewUrl);
      }
    };
  }, [imagePreviewUrl]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (imagePreviewUrl) {
      URL.revokeObjectURL(imagePreviewUrl);
    }

    setImageFile(file);
    setImagePreviewUrl(URL.createObjectURL(file));
  };

  const handleRemoveImage = () => {
    if (imagePreviewUrl) {
      URL.revokeObjectURL(imagePreviewUrl);
    }
    setImageFile(null);
    setImagePreviewUrl(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const supabase = getSupabaseClient();
    if (!supabase) {
      setError(
        "Supabase is not configured. Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local."
      );
      return;
    }

    const numericPrice = parseFloat(price);
    if (Number.isNaN(numericPrice) || numericPrice < 0) {
      setError("Please enter a valid price.");
      return;
    }

    setSubmitting(true);

    try {
      let uploadedImageUrl: string | null = null;

      if (imageFile) {
        const ext = imageFile.name.split(".").pop() || "jpg";
        const filePath = `${crypto.randomUUID()}.${ext}`;

        const { error: uploadError } = await supabase.storage
          .from(STORAGE_BUCKET)
          .upload(filePath, imageFile);

        if (uploadError) {
          throw new Error(`Image upload failed: ${uploadError.message}`);
        }

        const { data: publicUrlData } = supabase.storage
          .from(STORAGE_BUCKET)
          .getPublicUrl(filePath);

        uploadedImageUrl = publicUrlData.publicUrl;
      }

      const { data: inserted, error: insertError } = await supabase
        .from("listings")
        .insert({
          title: title.trim(),
          category,
          price: numericPrice,
          location: location.trim() || DEFAULT_LOCATION,
          seller_email: sellerEmail.trim(),
          description: description.trim() || null,
          image_url: uploadedImageUrl,
        })
        .select("id")
        .single();

      if (insertError) {
        throw new Error(insertError.message);
      }

      router.push(`/item/${inserted.id}`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to create listing."
      );
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="mb-4 flex items-center justify-between">
        <Link
          href="/create"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to listing types
        </Link>
        {!isSupabaseConfigured() && (
          <span className="rounded-md bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-800">
            Env vars not configured
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-xl border border-gray-200 bg-white p-5 lg:col-span-5"
        >
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-gray-800">
              Photos
            </label>
            {imagePreviewUrl ? (
              <div className="relative overflow-hidden rounded-lg border border-gray-200">
                <img
                  src={imagePreviewUrl}
                  alt="Selected preview"
                  className="h-44 w-full object-cover"
                />
                <button
                  type="button"
                  onClick={handleRemoveImage}
                  aria-label="Remove photo"
                  className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-red-600 text-white shadow hover:bg-red-700"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <label className="flex h-32 cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-gray-300 bg-gray-50 transition-colors hover:bg-gray-100">
                <ImagePlus className="mb-1.5 h-6 w-6 text-gray-500" />
                <span className="text-xs font-medium text-gray-700">
                  Add photo
                </span>
                <span className="mt-0.5 text-[11px] text-gray-400">
                  PNG, JPG, WEBP
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            )}
          </div>

          <div>
            <label
              htmlFor="title"
              className="mb-1 block text-xs font-semibold text-gray-800"
            >
              Title *
            </label>
            <input
              id="title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What are you selling?"
              className="h-10 w-full rounded-lg border border-gray-200 px-3 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="category"
              className="mb-1 block text-xs font-semibold text-gray-800"
            >
              Category *
            </label>
            <select
              id="category"
              required
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-900 focus:border-blue-500 focus:outline-none"
            >
              <option value="" disabled>
                Select a category
              </option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="price"
              className="mb-1 block text-xs font-semibold text-gray-800"
            >
              Price *
            </label>
            <input
              id="price"
              type="number"
              step="0.01"
              min="0"
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="0.00"
              className="h-10 w-full rounded-lg border border-gray-200 px-3 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="location"
              className="mb-1 block text-xs font-semibold text-gray-800"
            >
              Location
            </label>
            <input
              id="location"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder={DEFAULT_LOCATION}
              className="h-10 w-full rounded-lg border border-gray-200 px-3 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="sellerEmail"
              className="mb-1 block text-xs font-semibold text-gray-800"
            >
              Contact Email *
            </label>
            <input
              id="sellerEmail"
              type="email"
              required
              value={sellerEmail}
              onChange={(e) => setSellerEmail(e.target.value)}
              placeholder="you@example.com"
              className="h-10 w-full rounded-lg border border-gray-200 px-3 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="description"
              className="mb-1 block text-xs font-semibold text-gray-800"
            >
              Description
            </label>
            <textarea
              id="description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your item..."
              className="w-full rounded-lg border border-gray-200 p-3 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none"
            />
          </div>

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="h-10 w-full rounded-lg bg-blue-600 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Creating Listing..." : "Create Listing"}
          </button>
        </form>

        <div className="lg:col-span-7">
          <div className="mb-2 flex items-center justify-between px-1">
            <h2 className="text-sm font-semibold text-gray-700">Preview</h2>
          </div>
          <ListingDetailView
            isPreview
            listing={{
              title,
              price,
              category,
              location,
              seller_email: sellerEmail,
              description,
              image_url: imagePreviewUrl,
            }}
          />
        </div>
      </div>
    </div>
  );
};

const CreateItemPage = () => {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-6 text-sm text-gray-500">
          Loading form...
        </div>
      }
    >
      <CreateItemForm />
    </Suspense>
  );
};

export default CreateItemPage;
