import { Col, Form, Row } from "react-bootstrap";
import type { QuestionFilters as Filters } from "@/core/questions";
import { DIFFICULTIES, type Difficulty, type Module } from "@/types";

interface Props {
  filters: Filters;
  modules: Module[];
  onChange(next: Filters): void;
}

export function QuestionFilters({ filters, modules, onChange }: Props) {
  const set = (patch: Partial<Filters>) => onChange({ ...filters, ...patch });
  return (
    <Row className="g-2 align-items-end mb-3">
      <Col md={4}>
        <Form.Label htmlFor="q-search" className="small mb-1">Search</Form.Label>
        <Form.Control id="q-search" type="search" placeholder="Search by title" value={filters.search} onChange={(e) => set({ search: e.target.value })} />
      </Col>
      <Col sm={6} md={3}>
        <Form.Label htmlFor="q-filter-pattern" className="small mb-1">Pattern</Form.Label>
        <Form.Select id="q-filter-pattern" value={filters.moduleId} onChange={(e) => set({ moduleId: e.target.value })}>
          <option value="">All patterns</option>
          {modules.map((m) => (
            <option key={m.id} value={m.id}>{m.title}</option>
          ))}
        </Form.Select>
      </Col>
      <Col sm={6} md={2}>
        <Form.Label htmlFor="q-filter-difficulty" className="small mb-1">Difficulty</Form.Label>
        <Form.Select id="q-filter-difficulty" value={filters.difficulty} onChange={(e) => set({ difficulty: e.target.value as Difficulty | "" })}>
          <option value="">All</option>
          {DIFFICULTIES.map((d) => (
            <option key={d}>{d}</option>
          ))}
        </Form.Select>
      </Col>
      <Col md={3}>
        <Form.Check
          type="switch"
          id="q-filter-bookmarked"
          label="Bookmarked only"
          checked={filters.bookmarkedOnly}
          onChange={(e) => set({ bookmarkedOnly: e.target.checked })}
        />
      </Col>
    </Row>
  );
}
