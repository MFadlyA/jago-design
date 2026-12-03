import { useEffect, useState } from 'react';
import { mergeSharedStudioText, restoreStudioText } from '../utils/studioText';

export function useSharedTemplateState(template, defaults, sharedRow) {
  const [entry, setEntry] = useState(() => ({
    data: restoreStudioText(template, defaults, sharedRow?.content),
    sharedRow
  }));

  useEffect(() => {
    if (!sharedRow || sharedRow === entry.sharedRow) return;

    const applySharedText = () => {
      setEntry((current) => {
        if ((current.sharedRow?.revision ?? 0) >= sharedRow.revision) return current;
        return {
          data: mergeSharedStudioText(template, defaults, current.data, current.sharedRow?.content, sharedRow.content),
          sharedRow
        };
      });
    };

    // Canvas text commits on blur, so sync after the editor has recorded that edit.
    const focused = document.activeElement;
    if (focused?.isContentEditable) {
      const syncAfterBlur = () => queueMicrotask(applySharedText);
      focused.addEventListener('focusout', syncAfterBlur, { once: true });
      return () => focused.removeEventListener('focusout', syncAfterBlur);
    }
    applySharedText();
  }, [template, defaults, sharedRow, entry.sharedRow]);

  const setData = (update) => setEntry((current) => ({
    ...current,
    data: typeof update === 'function' ? update(current.data) : update
  }));

  return [entry.data, setData, entry.sharedRow?.revision];
}
