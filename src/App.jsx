import React, { useState } from 'react';

// --- COLLEGE TREASURY BANKING DATASET ---
const COLLEGE_BANK_TRANSACTIONS = [
  ['Tuition_Fee', 'Library_Fine', 'ID_Replacement'],
  ['Library_Fine', 'ID_Replacement'],
  ['Tuition_Fee', 'Library_Fine'],
  ['Lab_Material_Grant', 'Tech_Symposium_Budget', 'Catering_Invoice'],
  ['Tuition_Fee', 'Library_Fine', 'ID_Replacement', 'Tech_Symposium_Budget', 'Catering_Invoice'],
  ['Library_Fine', 'Tech_Symposium_Budget', 'Catering_Invoice']
];

export default function App() {
  // State variables for banking ledger, inputs, and thresholds
  const [transactions, setTransactions] = useState(COLLEGE_BANK_TRANSACTIONS);
  const [newTransactionInput, setNewTransactionInput] = useState('');
  const [minSupport, setMinSupport] = useState(33); // Default to roughly 2 out of 6 transactions
  const [minConfidence, setMinConfidence] = useState(60); 

  // Output storage states
  const [frequentItemsets, setFrequentItemsets] = useState([]);
  const [associationRules, setAssociationRules] = useState([]);
  const [hasRun, setHasRun] = useState(false);

  // --- ALGORITHM HELPER FUNCTIONS ---
  
  // Extracts unique ledger items across all bank entries
  const extractUniqueItems = (dataset) => {
    const items = new Set();
    dataset.forEach(tx => tx.forEach(item => items.add(item)));
    return Array.from(items).sort();
  };

  // Counts occurrences of a specific itemset cluster in the bank logs
  const calculateSupportCount = (itemset, dataset) => {
    let count = 0;
    dataset.forEach(tx => {
      if (itemset.every(item => tx.includes(item))) count++;
    });
    return count;
  };

  // Generates k-sized unique combinations for processing item candidates
  const generateCombinations = (arr, size) => {
    const results = [];
    const combine = (active, rest) => {
      if (active.length === size) {
        results.push(active);
        return;
      }
      for (let i = 0; i < rest.length; i++) {
        combine([...active, rest[i]], rest.slice(i + 1));
      }
    };
    combine([], arr);
    return results;
  };

  // --- CORE APRIORI DATA MINING ENGINE ---
  
  const computeApriori = () => {
    const totalTransactions = transactions.length;
    if (totalTransactions === 0) return;

    const minSupportCount = (minSupport / 100) * totalTransactions;
    const uniqueItems = extractUniqueItems(transactions);
    
    let globalFrequentItemsets = []; 
    let currentCandidates = uniqueItems.map(item => [item]);
    let currentK = 1;

    // Iterative Level-Wise Search Loop (C_k -> L_k)
    while (currentCandidates.length > 0) {
      const frequentAtCurrentK = [];

      // Filter and evaluate itemsets passing support criteria
      currentCandidates.forEach(candidate => {
        const count = calculateSupportCount(candidate, transactions);
        if (count >= minSupportCount) {
          frequentAtCurrentK.push({ itemset: candidate, count });
          globalFrequentItemsets.push({ itemset: candidate, count, level: currentK });
        }
      });

      if (frequentAtCurrentK.length === 0) break;

      // Extract remaining item tags to build structural components for the next level up
      const nextLevelPool = Array.from(
        new Set(frequentAtCurrentK.flatMap(f => f.itemset))
      ).sort();
      
      currentK++;
      currentCandidates = generateCombinations(nextLevelPool, currentK);
    }

    setFrequentItemsets(globalFrequentItemsets);
    deriveRules(globalFrequentItemsets, totalTransactions);
    setHasRun(true);
  };

  // Computes the strong conditional association implications matching our parameters
  const deriveRules = (allFrequent, totalTxs) => {
    const rulesList = [];

    allFrequent.forEach(frequentObj => {
      const itemset = frequentObj.itemset;
      if (itemset.length < 2) return; 

      for (let i = 1; i < itemset.length; i++) {
        const subsets = generateCombinations(itemset, i);
        
        subsets.forEach(antecedent => {
          const consequent = itemset.filter(item => !antecedent.includes(item));
          if (consequent.length === 0) return;

          const antecedentSupport = calculateSupportCount(antecedent, transactions);
          const jointSupport = frequentObj.count;
          const confidence = (jointSupport / antecedentSupport) * 100;

          if (confidence >= minConfidence) {
            rulesList.push({
              antecedent,
              consequent,
              support: (jointSupport / totalTxs) * 100,
              confidence
            });
          }
        });
      }
    });

    setAssociationRules(rulesList);
  };

  // --- BANK RECORDS INTERFACE MANAGEMENT ---
  const handleAddTransaction = (e) => {
    e.preventDefault();
    if (!newTransactionInput.trim()) return;
    const processedItems = newTransactionInput.split(',').map(i => i.trim()).filter(Boolean);
    setTransactions([...transactions, processedItems]);
    setNewTransactionInput('');
    setHasRun(false); // Reset calculation indicator to prompt recalculation
  };

  return (
    <div style={{ maxWidth: '1150px', margin: '40px auto', padding: '0 20px', fontFamily: 'system-ui, -apple-system, sans-serif', color: '#1e293b' }}>
      
      {/* Header Banner */}
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h1 style={{ fontSize: '32px', fontWeight: '800', color: 'WHITE', margin: '0 0 8px 0' }}>
          DUEPUR COLLEGE
        </h1>
        <p style={{ color: '#64748b', fontSize: '16px', margin: 0 }}>
          Apriori Market Basket Analysis on University Treasury Accounts & Transaction Logs
        </p>
      </div>

      {/* Inputs Configuration Interface */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px', marginBottom: '32px' }}>
        
        {/* Risk Threshold Selectors */}
        <div style={{ backgroundColor: '#ffffff', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
          <h3 style={{ margin: '0 0 20px 0', fontSize: '18px', fontWeight: '700', color: '#334155' }}>Audit Thresholds</h3>
          
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', fontWeight: '600', color: '#64748b', marginBottom: '6px', textTransform: 'uppercase' }}>
              <span>Minimum Support</span>
              <span style={{ color: '#4f46e5', fontFamily: 'monospace' }}>{minSupport}%</span>
            </label>
            <input 
              type="range" min="5" max="100" value={minSupport} 
              onChange={(e) => { setMinSupport(Number(e.target.value)); setHasRun(false); }}
              style={{ width: '100%', height: '6px', cursor: 'pointer' }}
            />
          </div>

          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', fontWeight: '600', color: '#64748b', marginBottom: '6px', textTransform: 'uppercase' }}>
              <span>Minimum Confidence</span>
              <span style={{ color: '#4f46e5', fontFamily: 'monospace' }}>{minConfidence}%</span>
            </label>
            <input 
              type="range" min="5" max="100" value={minConfidence} 
              onChange={(e) => { setMinConfidence(Number(e.target.value)); setHasRun(false); }}
              style={{ width: '100%', height: '6px', cursor: 'pointer' }}
            />
          </div>

          <button 
            onClick={computeApriori}
            style={{ width: '100%', padding: '12px', backgroundColor: '#4f46e5', color: '#ffffff', border: 'none', borderRadius: '8px', fontSize: '15px', fontWeight: '600', cursor: 'pointer', transition: 'background-color 0.2s' }}
          >
            Audit Transaction Patters
          </button>
        </div>

        {/* Treasury Ledger Table Display */}
        <div style={{ backgroundColor: '#ffffff', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ margin: '0 0 16px 0', fontSize: '18px', fontWeight: '700', color: '#334155' }}>Treasury Central Ledger</h3>
          
          <form onSubmit={handleAddTransaction} style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
            <input 
              type="text" 
              placeholder="e.g. Hostel_Rent, Mess_Bill, Exam_Fee" 
              value={newTransactionInput}
              onChange={(e) => setNewTransactionInput(e.target.value)}
              style={{ flex: 1, padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', outline: 'none' }}
            />
            <button type="submit" style={{ padding: '10px 16px', backgroundColor: '#059669', color: '#ffffff', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' }}>
              Log Record
            </button>
          </form>

          <div style={{ flex: 1, maxHeight: '160px', overflowY: 'auto', border: '1px solid #f1f5f9', borderRadius: '8px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
              <thead>
                <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', position: 'sticky', top: 0, fontSize: '11px', color: '#64748b', textTransform: 'uppercase', textAlign: 'left' }}>
                  <th style={{ padding: '8px 12px', width: '90px' }}>Ledger ID</th>
                  <th style={{ padding: '8px 12px' }}>Transaction Allocation Tokens</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '8px 12px', fontFamily: 'monospace', color: '#94a3b8', fontSize: '12px' }}>TXN-{1000 + idx + 1}</td>
                    <td style={{ padding: '8px 12px', fontWeight: '500' }}>{tx.join(', ')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* Processing Output Panels */}
      {hasRun && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '24px' }}>
          
          {/* Item Cluster Evaluation */}
          <div style={{ backgroundColor: '#ffffff', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
            <h3 style={{ margin: '0 0 16px 0', fontSize: '18px', fontWeight: '700', color: '#4f46e5', borderBottom: '2px solid #f1f5f9', paddingBottom: '10px' }}>
              Frequent Ledger Groupings ($L_k$)
            </h3>
            <div style={{ overflowX: 'auto', maxHeight: '380px' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', borderBottom: '1px solid #e2e8f0' }}>
                    <th style={{ paddingBottom: '8px' }}>Tier Depth</th>
                    <th style={{ paddingBottom: '8px' }}>Cluster Itemset</th>
                    <th style={{ paddingBottom: '8px', textAlign: 'right' }}>Frequency Count</th>
                  </tr>
                </thead>
                <tbody>
                  {frequentItemsets.map((f, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid #f8fafc', fontSize: '14px' }}>
                      <td style={{ padding: '10px 0', fontWeight: '700', color: '#818cf8' }}>Level {f.level}</td>
                      <td style={{ padding: '10px 0', fontFamily: 'monospace', color: '#334155' }}>
                        <span style={{ backgroundColor: '#f1f5f9', padding: '4px 8px', borderRadius: '6px' }}>
                          {`{ ${f.itemset.join(', ')} }`}
                        </span>
                      </td>
                      <td style={{ padding: '10px 0', textAlign: 'right', fontWeight: '700', color: '#475569', fontFamily: 'monospace' }}>{f.count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Conditional Dependency Rules */}
          <div style={{ backgroundColor: '#ffffff', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
            <h3 style={{ margin: '0 0 16px 0', fontSize: '18px', fontWeight: '700', color: '#059669', borderBottom: '2px solid #f1f5f9', paddingBottom: '10px' }}>
              Derived Behavioral Routing Rules
            </h3>
            <div style={{ overflowX: 'auto', maxHeight: '380px' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', borderBottom: '1px solid #e2e8f0' }}>
                    <th style={{ paddingBottom: '8px' }}>Predictive Correlation Link</th>
                    <th style={{ paddingBottom: '8px', textAlign: 'right' }}>Support Weight</th>
                    <th style={{ paddingBottom: '8px', textAlign: 'right' }}>Confidence Rule</th>
                  </tr>
                </thead>
                <tbody>
                  {associationRules.map((r, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid #f8fafc', fontSize: '14px' }}>
                      <td style={{ padding: '10px 0' }}>
                        <span style={{ fontWeight: '600', color: '#1e293b' }}>{r.antecedent.join(', ')}</span>
                        <span style={{ color: '#10b981', fontWeight: 'bold', margin: '0 8px' }}>➔</span>
                        <span style={{ color: '#64748b' }}>{r.consequent.join(', ')}</span>
                      </td>
                      <td style={{ padding: '10px 0', textAlign: 'right', color: '#64748b', fontFamily: 'monospace', fontSize: '13px' }}>{r.support.toFixed(0)}%</td>
                      <td style={{ padding: '10px 0', textAlign: 'right', fontWeight: '700', color: '#059669', fontFamily: 'monospace' }}>{r.confidence.toFixed(0)}%</td>
                    </tr>
                  ))}
                  {associationRules.length === 0 && (
                    <tr>
                      <td colSpan="3" style={{ textAlign: 'center', padding: '32px 0', color: '#94a3b8', fontSize: '14px', fontStyle: 'italic' }}>
                        No consistent multi-item system loops found at this setting.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}
    </div>
  );
}