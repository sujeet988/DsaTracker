import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Form, Modal, Spinner } from "react-bootstrap";
import { useForm } from "react-hook-form";
import { patternSchema, type PatternFormValues } from "./schemas";

interface Props {
  saving: boolean;
  /** Message from the server, e.g. "A pattern with this name already exists." */
  error?: string;
  onSubmit(title: string): void;
  onClose(): void;
}

/** Admin form to add a roadmap pattern. */
export function PatternFormModal({ saving, error, onSubmit, onClose }: Props) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PatternFormValues>({ resolver: zodResolver(patternSchema), defaultValues: { title: "" } });

  return (
    <Modal show onHide={onClose} centered>
      <Form onSubmit={handleSubmit((values) => onSubmit(values.title))} noValidate>
        <Modal.Header closeButton>
          <Modal.Title as="h2" className="h5">Add pattern</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group controlId="pattern-title">
            <Form.Label>Pattern name</Form.Label>
            <Form.Control placeholder="e.g. Heap / Priority Queue" isInvalid={!!errors.title || !!error} {...register("title")} />
            <Form.Control.Feedback type="invalid">{errors.title?.message ?? error}</Form.Control.Feedback>
          </Form.Group>
          <p className="small text-body-secondary mt-2 mb-0">It is added at the end of the roadmap. You can then add or move questions into it.</p>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={onClose} disabled={saving}>Cancel</Button>
          <Button type="submit" disabled={saving}>
            {saving && <Spinner size="sm" className="me-2" aria-hidden="true" />}
            Add pattern
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}
