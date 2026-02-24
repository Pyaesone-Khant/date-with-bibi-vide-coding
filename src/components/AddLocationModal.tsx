"use client";

import { Button, Modal, TextInput, Textarea } from "@mantine/core";
import { useForm } from "@mantine/form";
import { ImagePlus, MapPin, Type } from "lucide-react";
import { useState } from "react";

interface AddLocationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (values: { name: string; description: string; image_url: string }) => Promise<void>;
}

const imageRegex = /^https?:\/\/(?:[a-z0-9-]+\.)+[a-z]{2,}(?:\/[^\s]*)?$/i;

export function AddLocationModal({ isOpen, onClose, onSubmit }: AddLocationModalProps) {
  const [loading, setLoading] = useState(false);

  const form = useForm({
    initialValues: {
      name: "",
      description: "",
      image_url: "",
    },
    validate: {
      name: (value) => (value.trim().length > 10 ? null : "Location name is required"),
      image_url: (value) => (imageRegex.test(value) ? null : "Invalid image URL!"),
      description: (value) => (value.trim().length > 20 ? null : "Description is required"),
    },
  });

  const handleSubmit = async (values: typeof form.values) => {
    setLoading(true);

    try {
      await onSubmit(values);
      form.reset();
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      opened={isOpen}
      onClose={onClose}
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
            input:
              "!bg-background/50 !border-border/50 focus:!border-rose-500/50",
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
            input:
              "!bg-background/50 !border-border/50 focus:!border-rose-500/50",
            label: "!text-rose-500 !font-medium !mb-1.5",
          }}
        />

        <TextInput
          label="Image URL"
          placeholder="https://images.unsplash.com/..."
          leftSection={<ImagePlus className="w-4 h-4 text-rose-500" />}
          {...form.getInputProps("image_url")}
          classNames={{
            input:
              "!bg-background/50 !border-border/50 focus:!border-rose-500/50",
            label: "!text-rose-500 !font-medium !mb-1.5",
          }}
        />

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
