"use client";

import { ImageUploader } from "@/components/ImageUploader";
import { Button, Modal, Textarea, TextInput } from "@mantine/core";
import { useForm } from "@mantine/form";
import { MapPin, Type } from "lucide-react";
import { useState } from "react";

interface AddLocationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (values: { name: string; description: string; image_url: string }) => Promise<void>;
}

export function AddLocationModal({ isOpen, onClose, onSubmit }: AddLocationModalProps) {
  const [loading, setLoading] = useState(false);
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string | undefined>(undefined);
  const [imageError, setImageError] = useState<string | null>(null);

  const form = useForm({
    initialValues: {
      name: "",
      description: "",
    },
    validate: {
      name: (value) => (value.trim().length > 2 ? null : "Location name is required"),
      description: (value) => (value.trim().length > 10 ? null : "Please add a description"),
    },
  });

  const handleClose = () => {
    form.reset();
    setUploadedImageUrl(undefined);
    setImageError(null);
    onClose();
  };

  const handleSubmit = async (values: typeof form.values) => {
    if (!uploadedImageUrl) {
      setImageError("Please upload a location photo.");
      return;
    }
    setImageError(null);
    setLoading(true);
    try {
      await onSubmit({ ...values, image_url: uploadedImageUrl });
      form.reset();
      setUploadedImageUrl(undefined);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      opened={isOpen}
      onClose={handleClose}
      title={<span className="font-bold text-lg">Add New Location</span>}
      centered
      radius="md"
      classNames={{
        content: "!bg-background/90 !backdrop-blur-xl border border-border/50",
        header: "!bg-transparent",
        title: "!text-rose-500",
        close: "!text-foreground/70 hover:!text-rose-500 hover:!bg-rose-500/10",
      }}
    >
      <form onSubmit={form.onSubmit(handleSubmit)} className="space-y-4">
        <TextInput
          label="Location Name"
          placeholder="e.g. Cozy Café Downtown"
          leftSection={<Type className="w-4 h-4 text-rose-500" />}
          {...form.getInputProps("name")}
          classNames={{
            input: "!bg-background/50 !border-border/50 focus:!border-rose-500/50",
            label: "!text-rose-500 !font-medium !mb-1.5",
            error: "!text-red-500 !text-xs !mt-1",
          }}
        />

        <Textarea
          label="Description"
          placeholder="What makes this place special?"
          {...form.getInputProps("description")}
          minRows={3}
          classNames={{
            input: "!bg-background/50 !border-border/50 focus:!border-rose-500/50",
            label: "!text-rose-500 !font-medium !mb-1.5",
            error: "!text-red-500 !text-xs !mt-1",
          }}
        />

        <div>
          <ImageUploader
            folder="locations"
            label="Location Photo"
            onUploaded={(url) => { setUploadedImageUrl(url); setImageError(null); }}
            onCleared={() => setUploadedImageUrl(undefined)}
          />
          {imageError && <p className="text-xs text-red-500 mt-1">{imageError}</p>}
        </div>

        <Button
          type="submit"
          radius="xl"
          size="lg"
          fullWidth
          loading={loading}
          leftSection={!loading ? <MapPin className="w-4 h-4" /> : undefined}
          className="!bg-rose-600 hover:!bg-rose-700 !text-white mt-4 transition-colors shadow-lg shadow-rose-500/20"
        >
          Add Location
        </Button>
      </form>
    </Modal>
  );
}
