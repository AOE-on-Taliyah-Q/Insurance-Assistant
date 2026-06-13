import React, { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  BookOpenCheck,
  ChevronDown,
  FileText,
  Layers3,
  MapPinned,
  Send,
  Sparkles
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { catalog, fakeCitationResponse } from '@/data/catalog';
import './styles.css';

const templateState = catalog.states[0];

function getStateName(stateId) {
  return catalog.states.find((state) => state.id === stateId)?.name || stateId;
}

function getProgramsForType(typeId) {
  return templateState.types.find((type) => type.id === typeId)?.programs || [];
}

function getTypeName(typeId) {
  return templateState.types.find((type) => type.id === typeId)?.name || typeId;
}

function getProgramName(typeId, programId) {
  return getProgramsForType(typeId).find((program) => program.id === programId)?.name || programId;
}

function buildPayload(query, selectedStateIds, selectedTypes, selectedPrograms) {
  return {
    query,
    filters: {
      states: selectedStateIds,
      selections: selectedTypes.map((typeId) => ({
        type: typeId,
        programs: selectedPrograms[typeId] || []
      }))
    }
  };
}

function buildScopedSources(payload) {
  if (!payload) return [];

  return payload.filters.states.flatMap((stateId) =>
    payload.filters.selections.flatMap((selection) =>
      selection.programs.map((programId) => ({
        id: `${stateId}-${selection.type}-${programId}`,
        title: `${getStateName(stateId)} ${getTypeName(selection.type)} ${getProgramName(selection.type, programId)} Guide`,
        excerpt:
          'Placeholder citation text for the exact state, type, and program selected in the prompt scope.',
        state: getStateName(stateId),
        type: getTypeName(selection.type),
        program: getProgramName(selection.type, programId),
        document: `${stateId}-${selection.type}-${programId}-guide.pdf`.toUpperCase(),
        page: '1',
        section: 'Demo citation'
      }))
    )
  );
}

function ScopeBadgeList({ selectedStateIds, selectedTypes, selectedPrograms }) {
  if (selectedStateIds.length === 0 && selectedTypes.length === 0) {
    return (
      <Badge variant="outline" className="border-dashed text-muted-foreground">
        No scope selected
      </Badge>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      {selectedStateIds.map((stateId) => (
        <Badge key={stateId} variant="secondary">
          {getStateName(stateId)}
        </Badge>
      ))}
      {selectedTypes.map((typeId) => (
        <React.Fragment key={typeId}>
          <Badge variant="outline">{getTypeName(typeId)}</Badge>
          {(selectedPrograms[typeId] || []).map((programId) => (
            <Badge key={`${typeId}-${programId}`} variant="outline" className="bg-background">
              {getTypeName(typeId)} / {getProgramName(typeId, programId)}
            </Badge>
          ))}
        </React.Fragment>
      ))}
    </div>
  );
}

function ScopeSidebar({
  selectedStateIds,
  selectedTypes,
  selectedPrograms,
  onToggleState,
  onToggleType,
  onToggleProgram
}) {
  return (
    <aside className="border-r bg-sidebar text-sidebar-foreground">
      <div className="flex h-full flex-col">
        <div className="border-b px-5 py-4">
          <div className="flex items-center gap-2">
            <div className="flex size-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <Sparkles className="size-4" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-sm font-semibold">RAG Assistant</h1>
              <p className="text-xs text-muted-foreground">Prompt scope builder</p>
            </div>
          </div>
        </div>

        <div className="flex-1 space-y-5 overflow-auto p-5">
          <section className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium">
              <MapPinned className="size-4" aria-hidden="true" />
              <span>State</span>
            </div>
            <div className="space-y-2">
              {catalog.states.map((state) => {
                const checked = selectedStateIds.includes(state.id);

                return (
                  <div key={state.id} className="flex items-center gap-3 rounded-md border bg-background px-3 py-3">
                    <Checkbox
                      checked={checked}
                      onClick={() => onToggleState(state.id)}
                      aria-label={`Select ${state.name}`}
                    />
                    <button
                      type="button"
                      className="min-w-0 flex-1 text-left text-sm font-medium"
                      onClick={() => onToggleState(state.id)}
                    >
                      {state.name}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Layers3 className="size-4" aria-hidden="true" />
              <span>Type</span>
            </div>
            <div className="space-y-2">
              {templateState.types.map((type) => {
                const checked = selectedTypes.includes(type.id);

                return (
                  <div key={type.id} className="rounded-md border bg-background">
                    <div className="flex items-center gap-3 px-3 py-3">
                      <Checkbox
                        checked={checked}
                        onClick={() => onToggleType(type.id)}
                        aria-label={`Select ${type.name}`}
                      />
                      <button
                        type="button"
                        className="flex min-w-0 flex-1 items-center justify-between text-left text-sm font-medium"
                        onClick={() => onToggleType(type.id)}
                      >
                        <span>{type.name}</span>
                        <ChevronDown className="size-4 text-muted-foreground" aria-hidden="true" />
                      </button>
                    </div>

                    {checked ? (
                      <div className="space-y-2 border-t px-3 py-3">
                        {type.programs.map((program) => {
                          const programChecked = (selectedPrograms[type.id] || []).includes(program.id);

                          return (
                            <div key={program.id} className="flex items-center gap-3">
                              <Checkbox
                                checked={programChecked}
                                onClick={() => onToggleProgram(type.id, program.id)}
                                aria-label={`Select ${program.name} for ${type.name}`}
                              />
                              <button
                                type="button"
                                className="min-w-0 flex-1 text-left text-sm text-muted-foreground"
                                onClick={() => onToggleProgram(type.id, program.id)}
                              >
                                {program.name}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </aside>
  );
}

function ResponsePreview({ payload }) {
  const scopedSources = buildScopedSources(payload);

  if (!payload) {
    return (
      <Card className="min-h-72">
        <CardHeader>
          <CardTitle>Response</CardTitle>
          <CardDescription>Brief answer and relevant sources will appear here.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid min-h-40 place-items-center rounded-md border border-dashed text-sm text-muted-foreground">
            Ready
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Response</CardTitle>
        <CardDescription>Local fake data shaped for backend citations.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="rounded-md border bg-muted/40 p-4">
          <div className="mb-2 flex items-center gap-2 text-sm font-medium">
            <BookOpenCheck className="size-4" aria-hidden="true" />
            <span>Brief answer</span>
          </div>
          <p className="text-sm leading-6 text-foreground">{fakeCitationResponse.answer}</p>
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-medium">
            <FileText className="size-4" aria-hidden="true" />
            <span>Relevant sources</span>
          </div>
          {scopedSources.map((source) => (
            <article key={source.id} className="rounded-md border bg-background p-4">
              <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
                <h3 className="text-sm font-semibold">{source.title}</h3>
                <div className="flex flex-wrap gap-1">
                  <Badge variant="secondary">{source.state}</Badge>
                  <Badge variant="secondary">{source.type}</Badge>
                  <Badge variant="outline">{source.program}</Badge>
                </div>
              </div>
              <p className="text-sm leading-6 text-muted-foreground">{source.excerpt}</p>
              <div className="mt-3 flex flex-wrap gap-2 text-xs text-muted-foreground">
                <span>{source.document}</span>
                {source.page ? <span>Page {source.page}</span> : null}
                {source.section ? <span>{source.section}</span> : null}
              </div>
            </article>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function PayloadPreview({ payload }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Future request payload</CardTitle>
        <CardDescription>No backend request is made in this prototype.</CardDescription>
      </CardHeader>
      <CardContent>
        <pre className="max-h-80 overflow-auto rounded-md bg-slate-950 p-4 text-xs leading-5 text-slate-50">
          {payload ? JSON.stringify(payload, null, 2) : 'Payload preview will appear after submit.'}
        </pre>
      </CardContent>
    </Card>
  );
}

function App() {
  const [query, setQuery] = useState('');
  const [selectedStateIds, setSelectedStateIds] = useState([templateState.id]);
  const [selectedTypes, setSelectedTypes] = useState([]);
  const [selectedPrograms, setSelectedPrograms] = useState({});
  const [payload, setPayload] = useState(null);
  const [validationMessage, setValidationMessage] = useState('');

  const selectedProgramCount = useMemo(
    () => Object.values(selectedPrograms).reduce((count, programs) => count + programs.length, 0),
    [selectedPrograms]
  );

  function toggleState(stateId) {
    setPayload(null);
    setValidationMessage('');
    setSelectedStateIds((currentStateIds) =>
      currentStateIds.includes(stateId)
        ? currentStateIds.filter((id) => id !== stateId)
        : [...currentStateIds, stateId]
    );
  }

  function toggleType(typeId) {
    setPayload(null);
    setValidationMessage('');
    setSelectedTypes((currentTypes) => {
      if (currentTypes.includes(typeId)) {
        setSelectedPrograms((currentPrograms) => {
          const nextPrograms = { ...currentPrograms };
          delete nextPrograms[typeId];
          return nextPrograms;
        });
        return currentTypes.filter((id) => id !== typeId);
      }

      return [...currentTypes, typeId];
    });
  }

  function toggleProgram(typeId, programId) {
    setPayload(null);
    setValidationMessage('');
    setSelectedPrograms((currentPrograms) => {
      const programs = currentPrograms[typeId] || [];
      const nextPrograms = programs.includes(programId)
        ? programs.filter((id) => id !== programId)
        : [...programs, programId];

      return {
        ...currentPrograms,
        [typeId]: nextPrograms
      };
    });
  }

  function validate() {
    if (!query.trim()) return 'Add a query before sending.';
    if (selectedStateIds.length === 0) return 'Select at least one state.';
    if (selectedTypes.length === 0) return 'Select at least one type.';

    const incompleteType = selectedTypes.find((typeId) => (selectedPrograms[typeId] || []).length === 0);
    if (incompleteType) return `Select at least one program for ${getTypeName(incompleteType)}.`;

    return '';
  }

  function handleSubmit(event) {
    event.preventDefault();
    const message = validate();

    if (message) {
      setValidationMessage(message);
      setPayload(null);
      return;
    }

    setValidationMessage('');
    setPayload(buildPayload(query.trim(), selectedStateIds, selectedTypes, selectedPrograms));
  }

  return (
    <main className="grid min-h-screen bg-background text-foreground lg:grid-cols-[320px_minmax(0,1fr)]">
      <ScopeSidebar
        selectedStateIds={selectedStateIds}
        selectedTypes={selectedTypes}
        selectedPrograms={selectedPrograms}
        onToggleState={toggleState}
        onToggleType={toggleType}
        onToggleProgram={toggleProgram}
      />

      <section className="min-w-0">
        <header className="border-b bg-background/95 px-5 py-4">
          <div className="mx-auto flex max-w-6xl flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Louisiana demo</p>
              <h2 className="text-2xl font-semibold tracking-normal">Prompt workspace</h2>
            </div>
            <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
              <Badge variant="secondary">{selectedStateIds.length} states</Badge>
              <Badge variant="secondary">{selectedTypes.length} types</Badge>
              <Badge variant="secondary">{selectedProgramCount} programs</Badge>
            </div>
          </div>
        </header>

        <div className="mx-auto grid max-w-6xl gap-5 p-5 xl:grid-cols-[minmax(0,1fr)_420px]">
          <div className="space-y-5">
            <Card>
              <CardHeader>
                <CardTitle>Chat</CardTitle>
                <CardDescription>Compose the user question with the selected retrieval scope.</CardDescription>
              </CardHeader>
              <CardContent>
                <form className="space-y-4" onSubmit={handleSubmit}>
                  <div className="space-y-2">
                    <label htmlFor="query" className="text-sm font-medium">
                      Query
                    </label>
                    <Textarea
                      id="query"
                      value={query}
                      onChange={(event) => {
                        setQuery(event.target.value);
                        setPayload(null);
                        setValidationMessage('');
                      }}
                      placeholder="What should the assistant answer using the selected Louisiana materials?"
                      className="min-h-36 resize-y"
                    />
                  </div>

                  <div className="space-y-2">
                    <p className="text-sm font-medium">Selected scope</p>
                    <ScopeBadgeList
                      selectedStateIds={selectedStateIds}
                      selectedTypes={selectedTypes}
                      selectedPrograms={selectedPrograms}
                    />
                  </div>

                  {validationMessage ? (
                    <p className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                      {validationMessage}
                    </p>
                  ) : null}

                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm text-muted-foreground">{query.trim().length} characters</p>
                    <Button type="submit">
                      <Send className="size-4" aria-hidden="true" />
                      Send
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>

            <ResponsePreview payload={payload} />
          </div>

          <PayloadPreview payload={payload} />
        </div>
      </section>
    </main>
  );
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
