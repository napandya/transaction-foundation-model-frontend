import { useState } from 'react';
import { Empty, Panel } from '../../../components/ui';
import { num, stamp } from '../../../lib/format';
import type { TabProps } from './types';

export default function CheckpointsTab({ run }: TabProps) {
  const list = run.checkpoints;
  const [name, setName] = useState(list[0]?.name);
  const [copied, setCopied] = useState('');
  const k = list.find((x) => x.name === name) ?? list[0];
  if (!k)
    return (
      <Panel>
        <Empty>
          {run.checkpointCount
            ? `${run.checkpointCount} checkpoints are saved, but their details are not in this data yet.`
            : 'No checkpoint has been saved for this run.'}
        </Empty>
      </Panel>
    );
  const last = list.find((x) => x.name === 'last.pt'),
    twin = last?.sha384 ? list.find((x) => x !== last && x.sha384 === last.sha384) : undefined;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(k.sha384 ?? '');
      setCopied('Copied');
    } catch {
      setCopied('Copy failed. Select the text instead.');
    }
  };
  return (
    <div className="row">
      <Panel wide>
        <h2>Checkpoint registry</h2>
        <div className="scroll">
          <table style={{ minWidth: 560 }}>
            <thead>
              <tr>
                {['Checkpoint', 'Step', 'Size', 'Saved, UTC', 'In S3'].map((h) => (
                  <th key={h} scope="col">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {list.map((x) => (
                <tr key={x.name}>
                  <th scope="row">
                    <button
                      type="button"
                      className="link"
                      aria-pressed={x.name === k.name}
                      onClick={() => {
                        setName(x.name);
                        setCopied('');
                      }}
                    >
                      {x.name}
                    </button>
                  </th>
                  <td>{x.step == null ? 'latest' : num(x.step)}</td>
                  <td>{num(x.sizeMb, 1)} MB</td>
                  <td>{stamp(x.savedAt)}</td>
                  <td>{x.inS3 ? 'Yes' : 'No'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {twin && (
          <p className="muted">
            last.pt and {twin.name} have the same SHA-384, so they are the same file.
          </p>
        )}
      </Panel>
      <Panel>
        <h2>{k.name}</h2>
        <div>
          <span className="muted">Size</span>
          <br />
          {num(k.sizeMb, 1)} MB
        </div>
        <div>
          <span className="muted">S3 location</span>
          <br />
          <span className="wrap-any">{k.s3Key ?? 'Not in this data yet'}</span>
        </div>
        <div>
          <span className="muted">SHA-384</span>
          <br />
          <span className="wrap-any small">{k.sha384 ?? 'Not in this data yet'}</span>
        </div>
        {k.sha384 && (
          <div className="btns" style={{ alignItems: 'center' }}>
            <button className="btn" type="button" onClick={() => void copy()}>
              Copy SHA-384
            </button>
            <span role="status">{copied}</span>
          </div>
        )}
      </Panel>
    </div>
  );
}
