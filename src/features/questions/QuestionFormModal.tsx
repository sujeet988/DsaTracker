import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Form, Modal, Spinner } from "react-bootstrap";
import { useForm } from "react-hook-form";
import { DIFFICULTIES, type Difficulty, type Module, type QuestionItem } from "@/types";
import { questionSchema, type QuestionFormValues } from "./schemas";

interface Props {
  /** The question being edited, or undefined when adding. */
  question?: QuestionItem;
  modules: Module[];
  /** Pattern preselected when adding from a pattern section. */
  defaultModuleId?: string;
  saving: boolean;
  onSubmit(values: { title: string; link: string; difficulty: Difficulty; moduleId: string }): void;
  onClose(): void;
}

/** Admin form to add or edit a question. */
export function QuestionFormModal({ question, modules, defaultModuleId, saving, onSubmit, onClose }: Props) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<QuestionFormValues>({
    resolver: zodResolver(questionSchema),
    defaultValues: {
      title: question?.title ?? "",
      link: question?.link ?? "",
      difficulty: question?.difficulty ?? "Easy",
      moduleId: question?.moduleId ?? defaultModuleId ?? modules[0]?.id ?? "",
    },
  });

  return (
    <Modal show onHide={onClose} centered>
      <Form onSubmit={handleSubmit((values) => onSubmit({ ...values, difficulty: values.difficulty as Difficulty }))} noValidate>
        <Modal.Header closeButton>
          <Modal.Title as="h2" className="h5">{question ? "Edit question" : "Add question"}</Modal.Title>
        </Modal.Header>
        <Modal.Body className="d-grid gap-3">
          <Form.Group controlId="q-title">
            <Form.Label>Title</Form.Label>
            <Form.Control isInvalid={!!errors.title} {...register("title")} />
            <Form.Control.Feedback type="invalid">{errors.title?.message}</Form.Control.Feedback>
          </Form.Group>
          <Form.Group controlId="q-link">
            <Form.Label>LeetCode link</Form.Label>
            <Form.Control type="url" placeholder="https://leetcode.com/problems/..." isInvalid={!!errors.link} {...register("link")} />
            <Form.Control.Feedback type="invalid">{errors.link?.message}</Form.Control.Feedback>
          </Form.Group>
          <Form.Group controlId="q-pattern">
            <Form.Label>Pattern</Form.Label>
            <Form.Select isInvalid={!!errors.moduleId} {...register("moduleId")}>
              {modules.map((m) => (
                <option key={m.id} value={m.id}>{m.title}</option>
              ))}
            </Form.Select>
            <Form.Control.Feedback type="invalid">{errors.moduleId?.message}</Form.Control.Feedback>
          </Form.Group>
          <Form.Group controlId="q-difficulty">
            <Form.Label>Difficulty</Form.Label>
            <Form.Select {...register("difficulty")}>
              {DIFFICULTIES.map((d) => (
                <option key={d}>{d}</option>
              ))}
            </Form.Select>
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={onClose} disabled={saving}>Cancel</Button>
          <Button type="submit" disabled={saving}>
            {saving && <Spinner size="sm" className="me-2" aria-hidden="true" />}
            {question ? "Save changes" : "Add question"}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}
