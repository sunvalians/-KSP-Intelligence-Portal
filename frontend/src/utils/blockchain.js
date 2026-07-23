/**
 * Client-side blockchain validation helper.
 * Replicates Python SHA-256 hash chaining to verify database integrity.
 */

// Custom serializer matching Python json.dumps(data, sort_keys=True)
export function serializeRecord(prevHash, record) {
  const data = {
    id: record.id,
    date: record.date,
    district: record.district,
    taluk: record.taluk,
    crime_type: record.crime_type,
    status: record.status,
    suspects: record.suspects.map(s => ({
      name: s.name,
      age: s.age,
      status: s.status
    }))
  };

  // Sort top-level keys alphabetically
  const keys = Object.keys(data).sort();
  const parts = [];
  
  for (const key of keys) {
    const val = data[key];
    let valStr = '';
    
    if (Array.isArray(val)) {
      const itemStrings = [];
      for (const item of val) {
        // Sort suspect properties alphabetically: age, name, status
        const itemKeys = Object.keys(item).sort();
        const itemProps = itemKeys.map(k => {
          const v = item[k];
          return `"${k}": ${typeof v === 'string' ? `"${v}"` : v}`;
        });
        itemStrings.push(`{${itemProps.join(', ')}}`);
      }
      valStr = `[${itemStrings.join(', ')}]`;
    } else if (typeof val === 'string') {
      valStr = `"${val}"`;
    } else {
      valStr = val;
    }
    parts.push(`"${key}": ${valStr}`);
  }
  
  const serialized = `{${parts.join(', ')}}`;
  return prevHash + serialized;
}

// Compute SHA-256 hash in browser
export async function calculateHash(prevHash, record) {
  const payload = serializeRecord(prevHash, record);
  const msgBuffer = new TextEncoder().encode(payload);
  const hashBuffer = await window.crypto.subtle.digest('SHA-256', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Validates the full chain locally.
 * Returns true if valid, else returns the list of indices that failed.
 */
export async function verifyAuditChain(records) {
  const errors = [];
  let prevHash = '0'.repeat(64);

  for (let i = 0; i < records.length; i++) {
    const record = records[i];
    const computed = await calculateHash(prevHash, record);
    
    if (record.blockchain_hash !== computed || record.previous_hash !== prevHash) {
      errors.push({
        index: i,
        id: record.id,
        stored_hash: record.blockchain_hash,
        expected_hash: computed
      });
      // Synchronize index to let subsequent checks run
      prevHash = record.blockchain_hash;
    } else {
      prevHash = computed;
    }
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}
