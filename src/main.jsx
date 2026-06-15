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
import { catalog } from '@/data/catalog';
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

function buildBackendPayload(query, selectedStateIds, selectedTypes, selectedPrograms) {
  const selectedType = selectedTypes[0];
  const selectedProduct = selectedPrograms[selectedType]?.[0] || '';

  return {
    query,
    filters: {
      state: selectedStateIds[0],
      program: selectedType,
      product: selectedProduct
    }
  };
}

function normalizeCitations(response) {
  if (!response?.citations) return [];
  return Array.isArray(response.citations) ? response.citations : [];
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
              <span>Program</span>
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
                                aria-label={`Select product ${program.name} for ${type.name}`}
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

function ResponsePreview({ payload, response, isLoading, error }) {
  const citations = normalizeCitations(response);
  const totalCitationCount = response?.total_citation_count || citations.length;
  const answer = response?.answer || response?.result?.answer;
  const fallbackResponse = response && !answer ? JSON.stringify(response, null, 2) : null;

  if (!payload && !isLoading && !error) {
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
        <CardDescription>Backend answer and citations from NotebookLM.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="rounded-md border bg-muted/40 p-4">
          <div className="mb-2 flex items-center gap-2 text-sm font-medium">
            <BookOpenCheck className="size-4" aria-hidden="true" />
            <span>Brief answer</span>
          </div>
          {fallbackResponse ? (
            <pre className="overflow-auto whitespace-pre-wrap text-sm leading-6 text-foreground">{fallbackResponse}</pre>
          ) : (
            <p className="text-sm leading-6 text-foreground">
              {isLoading ? 'Loading...' : error || answer || 'Ready'}
            </p>
          )}
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-medium">
            <FileText className="size-4" aria-hidden="true" />
            <span>Relevant sources</span>
          </div>
          {totalCitationCount > 0 ? (
            <p className="text-xs text-muted-foreground">
              Showing {citations.length} of {totalCitationCount} citations.
            </p>
          ) : null}
          {citations.length === 0 ? (
            <p className="rounded-md border border-dashed p-4 text-sm text-muted-foreground">
              No citations returned.
            </p>
          ) : null}
          {citations.map((source, index) => (
            <article key={`${source.source_id || source.title || source.label || 'source'}-${index}`} className="rounded-md border bg-background p-4">
              <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-medium uppercase tracking-normal text-muted-foreground">
                    {source.label || `Source ${index + 1}`}
                  </p>
                  <h3 className="break-words text-sm font-semibold">{source.title || 'Untitled source'}</h3>
                </div>
                {source.url ? (
                  <a className="text-xs font-medium text-primary hover:underline" href={source.url} target="_blank" rel="noreferrer">
                    Open source
                  </a>
                ) : null}
              </div>
              {source.excerpt ? (
                <p className="text-sm leading-6 text-muted-foreground">{source.excerpt}</p>
              ) : null}
              <div className="mt-3 flex flex-wrap gap-2 text-xs text-muted-foreground">
                {source.page ? <span>Page {source.page}</span> : null}
                {source.source_id ? <span>Source ID: {source.source_id}</span> : null}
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
        <CardTitle>Backend request payload</CardTitle>
        <CardDescription>Exact request body sent to the backend.</CardDescription>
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
  const [response, setResponse] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [validationMessage, setValidationMessage] = useState('');

  const selectedProgramCount = useMemo(
    () => Object.values(selectedPrograms).reduce((count, programs) => count + programs.length, 0),
    [selectedPrograms]
  );

  function toggleState(stateId) {
    setPayload(null);
    setResponse(null);
    setError('');
    setValidationMessage('');
    setSelectedStateIds((currentStateIds) => (currentStateIds.includes(stateId) ? [] : [stateId]));
  }

  function toggleType(typeId) {
    setPayload(null);
    setResponse(null);
    setError('');
    setValidationMessage('');
    setSelectedTypes((currentTypes) => {
      if (currentTypes.includes(typeId)) {
        setSelectedPrograms({});
        return [];
      }

      setSelectedPrograms({});
      return [typeId];
    });
  }

  function toggleProgram(typeId, programId) {
    setPayload(null);
    setResponse(null);
    setError('');
    setValidationMessage('');
    setSelectedPrograms((currentPrograms) => {
      const programs = currentPrograms[typeId] || [];
      const nextPrograms = programs.includes(programId) ? [] : [programId];

      return {
        ...currentPrograms,
        [typeId]: nextPrograms
      };
    });
  }

  function validate() {
    if (!query.trim()) return 'Add a query before sending.';
    if (selectedStateIds.length === 0) return 'Select at least one state.';
    if (selectedTypes.length === 0) return 'Select a program.';

    const incompleteType = selectedTypes.find((typeId) => (selectedPrograms[typeId] || []).length === 0);
    if (incompleteType) return `Select a product for ${getTypeName(incompleteType)}.`;

    return '';
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const message = validate();

    if (message) {
      setValidationMessage(message);
      setPayload(null);
      setResponse(null);
      setError('');
      return;
    }

    const nextPayload = buildBackendPayload(query.trim(), selectedStateIds, selectedTypes, selectedPrograms);

    setValidationMessage('');
    setPayload(nextPayload);
    setResponse(null);
    setError('');
    setIsLoading(true);

    console.log("FINAL PAYLOAD:", nextPayload);

    try {
      const res = await fetch("http://localhost:8000/ask", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(nextPayload)
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.detail || `Request failed with status ${res.status}`);
      }

      setResponse(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Request failed.');
    } finally {
      setIsLoading(false);
    }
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
              <Badge variant="secondary">{selectedTypes.length} programs</Badge>
              <Badge variant="secondary">{selectedProgramCount} products</Badge>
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
                        setResponse(null);
                        setError('');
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
                    <Button type="submit" disabled={isLoading}>
                      <Send className="size-4" aria-hidden="true" />
                      {isLoading ? 'Loading...' : 'Send'}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>

            <ResponsePreview payload={payload} response={response} isLoading={isLoading} error={error} />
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
