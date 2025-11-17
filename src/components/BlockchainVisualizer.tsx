"use client"
import { useState, useEffect } from 'react'
import * as crypto from 'crypto'

type Transaction = {
  from: string
  to: string
  amount: number
}

type Block = {
  index: number
  timestamp: number
  transactions: Transaction[]
  previousHash: string
  hash: string
  nonce: number
}

export function BlockchainVisualizer() {
  const [blocks, setBlocks] = useState<Block[]>([])
  const [pendingTransactions, setPendingTransactions] = useState<Transaction[]>([
    { from: 'Alice', to: 'Bob', amount: 10 },
    { from: 'Bob', to: 'Charlie', amount: 5 }
  ])
  const [miningStatus, setMiningStatus] = useState('')
  const [difficulty, setDifficulty] = useState(3)
  const [newTransaction, setNewTransaction] = useState({ from: '', to: '', amount: 0 })

  // Fonction pour calculer le hash d'un bloc
  const calculateHash = (block: Omit<Block, 'hash'>): string => {
    const data = `${block.index}${block.timestamp}${JSON.stringify(block.transactions)}${block.previousHash}${block.nonce}`
    return crypto.createHash('sha256').update(data).digest('hex')
  }

  // Fonction pour créer le bloc genesis
  const createGenesisBlock = (): Block => {
    const genesisBlock = {
      index: 0,
      timestamp: Date.now(),
      transactions: [],
      previousHash: '0',
      nonce: 0
    }
    return {
      ...genesisBlock,
      hash: calculateHash(genesisBlock)
    }
  }

  // Fonction pour miner un bloc
  const mineBlock = (block: Omit<Block, 'hash'>): Block => {
    let nonce = 0
    let hash = calculateHash({ ...block, nonce })
    const target = '0'.repeat(difficulty)
    
    while (hash.substring(0, difficulty) !== target) {
      nonce++
      hash = calculateHash({ ...block, nonce })
    }
    
    return {
      ...block,
      nonce,
      hash
    }
  }

  // Fonction pour créer un nouveau bloc
  const createNewBlock = (transactions: Transaction[], previousBlock: Block): Block => {
    const newBlock = {
      index: previousBlock.index + 1,
      timestamp: Date.now(),
      transactions,
      previousHash: previousBlock.hash,
      nonce: 0
    }
    
    return mineBlock(newBlock)
  }

  // Initialiser la blockchain
  useEffect(() => {
    const genesis = createGenesisBlock()
    setBlocks([genesis])
  }, [])

  // Fonction pour miner un nouveau bloc
  const minePendingTransactions = () => {
    if (pendingTransactions.length === 0) {
      setMiningStatus('Aucune transaction en attente')
      return
    }
    
    setMiningStatus('Minage en cours...')
    
    // Simuler le minage avec un délai
    setTimeout(() => {
      const lastBlock = blocks[blocks.length - 1]
      const newBlock = createNewBlock(pendingTransactions, lastBlock)
      
      setBlocks(prev => [...prev, newBlock])
      setPendingTransactions([])
      setMiningStatus(`Bloc #${newBlock.index} miné avec succès !`)
    }, 2000)
  }

  // Fonction pour ajouter une transaction
  const addTransaction = () => {
    if (newTransaction.from && newTransaction.to && newTransaction.amount > 0) {
      setPendingTransactions(prev => [...prev, { ...newTransaction }])
      setNewTransaction({ from: '', to: '', amount: 0 })
    }
  }

  // Fonction pour vérifier l'intégrité de la blockchain
  const verifyBlockchain = (): boolean => {
    for (let i = 1; i < blocks.length; i++) {
      const currentBlock = blocks[i]
      const previousBlock = blocks[i - 1]
      
      // Vérifier le hash du bloc
      if (currentBlock.hash !== calculateHash(currentBlock)) {
        return false
      }
      
      // Vérifier le lien avec le bloc précédent
      if (currentBlock.previousHash !== previousBlock.hash) {
        return false
      }
    }
    return true
  }

  const isBlockchainValid = verifyBlockchain()

  if (blocks.length === 0) return <div>Initialisation de la blockchain...</div>

  return (
    <div className="space-y-4 p-4 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm">
      <div className="min-h-[500px] flex flex-col">
        <div className="flex-1 flex flex-col items-center justify-center mb-6">
          {/* Visualisation de la blockchain */}
          <div className="w-full max-w-4xl">
            <h3 className="font-medium mb-2">Blockchain :</h3>
            <div className="space-y-4 max-h-96 overflow-y-auto p-2">
              {blocks.map((block, index) => (
                <div 
                  key={block.hash} 
                  className={`p-4 rounded-lg border ${
                    index === 0 
                      ? 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-700' 
                      : 'bg-slate-100 dark:bg-slate-700 border-slate-200 dark:border-slate-600'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="font-bold">
                        Bloc #{block.index} {index === 0 ? '(Genesis)' : ''}
                      </div>
                      <div className="text-sm text-slate-600 dark:text-slate-400">
                        {new Date(block.timestamp).toLocaleString()}
                      </div>
                    </div>
                    <div className="text-xs font-mono break-all max-w-xs">
                      {block.hash.substring(0, 16)}...
                    </div>
                  </div>
                  
                  <div className="mt-2 text-sm">
                    <div className="font-medium">Transactions :</div>
                    {block.transactions.length > 0 ? (
                      <ul className="list-disc list-inside mt-1 space-y-1">
                        {block.transactions.map((tx, txIndex) => (
                          <li key={txIndex}>
                            {tx.from} → {tx.to} : {tx.amount} coins
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <div className="italic text-slate-500">Aucune transaction</div>
                    )}
                  </div>
                  
                  <div className="mt-2 text-xs text-slate-600 dark:text-slate-400">
                    Précédent : {block.previousHash.substring(0, 16)}...
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-400">
                    Nonce : {block.nonce}
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          {/* Transactions en attente */}
          <div className="mt-6 w-full max-w-2xl">
            <h3 className="font-medium mb-2">Transactions en attente :</h3>
            <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              {pendingTransactions.length > 0 ? (
                <ul className="space-y-2">
                  {pendingTransactions.map((tx, index) => (
                    <li key={index} className="flex justify-between items-center">
                      <span>{tx.from} → {tx.to} : {tx.amount} coins</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="text-center text-slate-600 dark:text-slate-400 italic">
                  Aucune transaction en attente
                </div>
              )}
            </div>
          </div>
          
          {/* Statut */}
          {miningStatus && (
            <div className="mt-4 p-3 bg-green-50 dark:bg-green-900/30 text-green-800 dark:text-green-200 rounded-lg text-center">
              {miningStatus}
            </div>
          )}
          
          {/* Validation */}
          <div className="mt-4 p-3 rounded-lg text-center">
            <div className={`font-medium ${isBlockchainValid ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
              Blockchain {isBlockchainValid ? 'valide' : 'invalide'}
            </div>
          </div>
        </div>
        
        {/* Contrôles */}
        <div className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1">Difficulté</label>
              <input
                type="number"
                min="1"
                max="6"
                value={difficulty}
                onChange={(e) => setDifficulty(parseInt(e.target.value) || 3)}
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
              />
            </div>
            
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1">Nouvelle transaction</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="De"
                  value={newTransaction.from}
                  onChange={(e) => setNewTransaction(prev => ({ ...prev, from: e.target.value }))}
                  className="flex-1 px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
                />
                <input
                  type="text"
                  placeholder="À"
                  value={newTransaction.to}
                  onChange={(e) => setNewTransaction(prev => ({ ...prev, to: e.target.value }))}
                  className="flex-1 px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
                />
                <input
                  type="number"
                  placeholder="Montant"
                  value={newTransaction.amount || ''}
                  onChange={(e) => setNewTransaction(prev => ({ ...prev, amount: parseInt(e.target.value) || 0 }))}
                  className="w-24 px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
                />
                <button
                  className="px-3 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-md transition-colors"
                  onClick={addTransaction}
                >
                  Ajouter
                </button>
              </div>
            </div>
          </div>
          
          <div className="flex gap-3 items-center justify-center">
            <button 
              className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-md transition-colors flex items-center gap-2"
              onClick={minePendingTransactions}
              disabled={pendingTransactions.length === 0}
            >
              Miner le bloc
            </button>
            
            <button 
              className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-md transition-colors"
              onClick={() => {
                const genesis = createGenesisBlock()
                setBlocks([genesis])
                setPendingTransactions([])
                setMiningStatus('')
              }}
            >
              Réinitialiser
            </button>
          </div>
          
          <div className="text-center text-sm text-slate-600 dark:text-slate-400">
            Nombre de blocs : {blocks.length} | Transactions en attente : {pendingTransactions.length}
          </div>
        </div>
      </div>
    </div>
  )
}