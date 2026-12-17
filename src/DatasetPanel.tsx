import { useEffect, useState, type ReactNode } from 'react';
import type { Language, SafetyDataBundle } from './types';
import { datasetRepository } from './lib/datasetRepository';

type State<T> = {status: 'loading'} | {status: 'ready'; value: T} | {status: 'failed'};
export function DatasetPanel<K extends keyof SafetyDataBundle>({keys, language, children}: {keys: readonly K[]; language: Language; children: (data: Pick<SafetyDataBundle, K>) => ReactNode}) {
  const [state, setState] = useState<State<Pick<SafetyDataBundle, K>>>({status:'loading'});
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let current = true;
    datasetRepository.fields(keys).then(value => { if (current) setState({status:'ready', value}); }, () => { if (current) setState({status:'failed'}); });
    return () => { current = false; };
  }, [keys, attempt]);
  if (state.status === 'ready') return children(state.value);
  if (state.status === 'loading') return <p role="status">{language === 'zh' ? '載入資料中...' : 'Loading data...'}</p>;
  return <section role="alert"><p>{language === 'zh' ? '資料暫時無法載入' : 'Dataset temporarily unavailable'}</p><button type="button" onClick={() => {setState({status:'loading'}); setAttempt(n => n+1);}}>{language === 'zh' ? '重試' : 'Retry'}</button></section>;
}
