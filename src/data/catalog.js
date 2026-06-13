export const catalog = {
  states: [
    {
      id: 'LA',
      name: 'Louisiana',
      types: [
        {
          id: 'type-a',
          name: 'Manuals',
          programs: [
            { id: 'program-1', name: 'DP/DPC' },
            { id: 'program-2', name: 'HO/HOC' },
            { id: 'program-3', name: 'MH1/MHC' },
            { id: 'program-4', name: 'MH3' }
          ]
        },
        {
          id: 'type-b',
          name: 'Forms',
          programs: [
            { id: 'program-1', name: 'DP/DPC' },
            { id: 'program-2', name: 'HO/HOC' },
            { id: 'program-3', name: 'MH1/MHC' },
            { id: 'program-4', name: 'MH3' }
          ]
        }
      ]
    }
  ]
};

export const fakeCitationResponse = {
  answer:
    'The answer is scoped to the selected states, types, and programs. The backend response should stay brief and attach every source used to produce the answer.'
};
