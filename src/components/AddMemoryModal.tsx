import { Button, Modal, Textarea, TextInput } from "@mantine/core";
import { useForm } from "@mantine/form";
import { Camera, Heart, Image } from "lucide-react";
import { useState } from "react";

interface AddMemoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (values: { image_url?: string; notes?: string }) => Promise<void>;
  locationName?: string;
}

export function AddMemoryModal({ isOpen, onClose, onSubmit, locationName }: AddMemoryModalProps) {
  const [loading, setLoading] = useState(false);

  const form = useForm({
    initialValues: {
      image_url: "",
      notes: "",
    },
  });

  const handleClose = () => {
    form.reset();
    onClose();
  };

  const handleSubmit = async (values: typeof form.values) => {
    setLoading(true);
    try {
      await onSubmit({
        image_url: values.image_url || undefined,
        notes: values.notes || undefined,
      });
      form.reset();
      onClose();
    } catch (e) {
      console.error("Failed to add memory:", e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      opened={isOpen}
      onClose={handleClose}
      title={
        <div className="flex items-center gap-2">
          <Camera className="w-5 h-5 text-rose-500" />
          <span className="font-bold text-lg">Add a Memory</span>
        </div>
      }
      centered
      radius="md"
      classNames={{
        content: "!bg-background/90 !backdrop-blur-xl border border-border/50",
        header: "!bg-transparent",
        title: "!text-rose-500",
        close: "!text-foreground/70 hover:!text-rose-500 hover:!bg-rose-500/10",
      }}
    >
      {locationName && (
        <p className="text-sm text-rose-500 mb-4 -mt-1">
          For <span className="font-medium">{locationName}</span>
        </p>
      )}

      <form onSubmit={form.onSubmit(handleSubmit)} className="space-y-4">
        <TextInput
          label="Photo URL (Optional)"
          placeholder="https://..."
          leftSection={<Image className="w-4 h-4 text-rose-500" />}
          {...form.getInputProps("image_url")}
          classNames={{
            input:
              "!bg-background/50 !border-border/50 focus:!border-rose-500/50 placeholder:!text-foreground/30",
            label: "!text-rose-500 !font-medium !mb-1.5",
          }}
        />

        <Textarea
          label="Caption / Notes (Optional)"
          placeholder="Write a little something about this memory..."
          rows={3}
          {...form.getInputProps("notes")}
          classNames={{
            input:
              "!bg-background/50 !border-border/50 focus:!border-rose-500/50 placeholder:!text-foreground/30",
            label: "!text-rose-500 !font-medium !mb-1.5",
          }}
        />

        <Button
          type="submit"
          radius="xl"
          size="lg"
          fullWidth
          loading={loading}
          leftSection={!loading ? <Heart className="w-4 h-4" /> : undefined}
          className="!bg-rose-600 hover:!bg-rose-700 !text-white transition-colors shadow-lg shadow-rose-500/20"
        >
          Save Memory
        </Button>
      </form>
    </Modal>
  );
}
