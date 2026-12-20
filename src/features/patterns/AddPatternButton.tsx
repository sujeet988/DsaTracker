import { useState } from "react";
import { Button, type ButtonProps } from "react-bootstrap";
import { toast } from "@/components/toast";
import { appConfig } from "@/config/app";
import { useAuth } from "@/core/auth";
import type { ID } from "@/types";
import { can } from "@/core/permissions";
import { useCreatePattern } from "@/core/queries";
import { PatternFormModal } from "./PatternFormModal";

type Props = Pick<ButtonProps, "variant" | "size" | "className"> & {
  /** The course to add the pattern to. Defaults to the roadmap course. */
  courseId?: ID;
};

/**
 * "Add pattern" button with its form. Shows only for admins, so it can be dropped
 * anywhere (sidebar, Roadmap, Questions) without repeating the permission check.
 */
export function AddPatternButton({ variant = "outline-primary", size, className, courseId = appConfig.roadmapCourseId }: Props) {
  const user = useAuth((s) => s.user);
  const [open, setOpen] = useState(false);
  const createPattern = useCreatePattern();

  if (!can(user, "pattern:create")) return null;

  async function addPattern(title: string) {
    try {
      await createPattern.mutateAsync({ courseId, title });
      toast.success("Pattern added.");
      setOpen(false);
    } catch {
      // The form shows the error (for example, a duplicate name).
    }
  }

  return (
    <>
      <Button
        variant={variant}
        size={size}
        className={className}
        onClick={() => {
          createPattern.reset();
          setOpen(true);
        }}
      >
        <i className="bi bi-diagram-3 me-1" aria-hidden="true" /> Add pattern
      </Button>
      {open && (
        <PatternFormModal
          saving={createPattern.isPending}
          error={createPattern.error?.message}
          onSubmit={addPattern}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}
