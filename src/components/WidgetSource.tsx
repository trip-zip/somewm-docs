import React from 'react';
import CodeBlock from '@theme/CodeBlock';
import styles from './WidgetSource.module.css';

interface WidgetSourceProps {
  children: React.ReactNode;
  file?: string;
  summary?: string;
}

export default function WidgetSource({
  children,
  file,
  summary,
}: WidgetSourceProps): React.ReactElement {
  return (
    <details className={styles.source}>
      <summary>Show Lua</summary>
      <div className={styles.content}>
        {file ? (
          <>
            <p>
              Save this as <code>/tmp/{file}</code>, then run:
            </p>
            <CodeBlock language="sh">
              {`somewm-client eval 'dofile("/tmp/${file}")'`}
            </CodeBlock>
            <p>
              It opens the figure on your primary screen and closes after two
              minutes.{summary ? ` ${summary}` : ''}
            </p>
            {children}
            <p>
              <a href={`/img/reference/wibox/${file}`}>Download the Lua file</a>.
              To close it early:
            </p>
            <CodeBlock language="sh">
              {`somewm-client eval 'if somewm_reference_figure then somewm_reference_figure.stop() end'`}
            </CodeBlock>
          </>
        ) : (
          children
        )}
      </div>
    </details>
  );
}
