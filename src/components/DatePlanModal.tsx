import { Button, Modal, Textarea } from "@mantine/core";
import { DatePickerInput } from "@mantine/dates";
import { useForm } from "@mantine/form";
import dayjs from "dayjs";
import { Calendar, Heart, Pencil } from "lucide-react";
import { useEffect, useState } from "react";

interface DatePlanModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (values: { date: Date | null; outfits?: string }) => Promise<void>;
  existingPlan?: {
    planned_date: string;
    outfits?: string | null;
  } | null;
}

export function DatePlanModal({ isOpen, onClose, onSubmit, existingPlan }: DatePlanModalProps) {
  const [loading, setLoading] = useState(false);
  const isEditing = !!existingPlan;

  const form = useForm({
    initialValues: {
      date: null as Date | null,
      outfits: "",
    },
    validate: {
      date: (value) => (value ? null : "Please pick a date"),
    },
  });

  // Pre-fill form when editing
  useEffect(() => {
    if (isOpen && existingPlan) {
      form.setValues({
        date: new Date(existingPlan.planned_date),
        outfits: existingPlan.outfits || "",
      });
    } else if (isOpen && !existingPlan) {
      form.reset();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, existingPlan]);

  const handleSubmit = async (values: typeof form.values) => {
    setLoading(true);
    try {
      await onSubmit(values);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      opened={isOpen}
      onClose={onClose}
      title={
        <span className="font-bold text-lg">
          {isEditing ? "Edit Our Date" : "Plan Our Date"}
        </span>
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
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <DatePickerInput
          label="Date"
          placeholder="Pick a date"
          leftSection={<Calendar className="w-4 h-4 text-rose-500" />}
          {...form.getInputProps("date")}
          minDate={dayjs().add(1, "day").toDate()}
          maxDate={dayjs().add(1, "month").toDate()}
          error={form.errors.date}
          classNames={{
            input:
              "!bg-background/50 !border-border/50 focus:!border-rose-500/50 placeholder:!text-rose-500",
            label: "!text-rose-500 !font-medium !mb-1.5",
            day: "hover:!bg-rose-500/20 data-[selected]:!bg-rose-600",
            calendarHeader: "text-rose-600",
            error: "!text-red-500 !text-xs !mt-1",
          }}
        />
        <Textarea
          label="Outfit Preferences (Optional)"
          placeholder="e.g. Cozy sweaters, fancy dress..."
          {...form.getInputProps("outfits")}
          classNames={{
            input:
              "!bg-background/50 !border-border/50 focus:!border-rose-500/50 placeholder:!text-rose-200",
            label: "!text-rose-500 !font-medium !mb-1.5",
          }}
        />

        <Button
          type="submit"
          radius="xl"
          size="lg"
          fullWidth
          loading={loading}
          leftSection={
            !loading ? (
              isEditing ? <Pencil className="w-4 h-4" /> : <Heart className="w-4 h-4" />
            ) : undefined
          }
          className="!bg-rose-600 hover:!bg-rose-700 !text-white mt-4 transition-colors shadow-lg shadow-rose-500/20"
        >
          {isEditing ? "Update Date" : "Confirm Date"}
        </Button>
      </form>
    </Modal>
  );
}
