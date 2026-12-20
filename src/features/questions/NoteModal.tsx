import { useState } from "react";
import { Button, Form, Modal } from "react-bootstrap";

interface Props {
  title: string;
  initialNote: string;
  onSave(note: string): void;
  onClose(): void;
}

export function NoteModal({ title, initialNote, onSave, onClose }: Props) {
  const [note, setNote] = useState(initialNote);
  return (
    <Modal show onHide={onClose} centered>
      <Modal.Header closeButton>
        <Modal.Title as="h2" className="h5">Note: {title}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form.Group controlId="question-note">
          <Form.Label>Your private note</Form.Label>
          <Form.Control as="textarea" rows={5} value={note} onChange={(e) => setNote(e.target.value)} />
        </Form.Group>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="outline-secondary" onClick={onClose}>Cancel</Button>
        <Button onClick={() => onSave(note)}>Save note</Button>
      </Modal.Footer>
    </Modal>
  );
}
