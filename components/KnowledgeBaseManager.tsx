/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useEffect } from 'react';
import { Plus, Trash2, ChevronDown, X, Edit2, Check, X as XIcon } from 'lucide-react';
import { URLGroup } from '../types';

interface KnowledgeBaseManagerProps {
  urls: string[];
  onAddUrl: (url: string) => void;
  onRemoveUrl: (url: string) => void;
  onClearUrls: (groupId: string) => void;
  maxUrls: number;
  urlGroups: URLGroup[];
  activeUrlGroupId: string;
  onSetGroupId: (id: string) => void;
  onCloseSidebar?: () => void;
  onCreateGroup: (name: string, maxUrls: number, topic: string) => void;
  onUpdateGroupTopic: (groupId: string, topic: string) => void;
  onDeleteGroup: (id: string) => void;
  isCurrentGroupDeletable: boolean;
  onSaveChanges: () => void;
  hasUnsavedChanges: boolean;
}

const KnowledgeBaseManager: React.FC<KnowledgeBaseManagerProps> = ({ 
  urls, 
  onAddUrl, 
  onRemoveUrl,
  onClearUrls,
  maxUrls,
  urlGroups,
  activeUrlGroupId,
  onSetGroupId,
  onCloseSidebar,
  onCreateGroup,
  onUpdateGroupTopic,
  onDeleteGroup,
  isCurrentGroupDeletable,
  onSaveChanges,
  hasUnsavedChanges,
}) => {
  const [currentUrlInput, setCurrentUrlInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  
  // Create Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupMaxUrls, setNewGroupMaxUrls] = useState<number | string>(20);
  const [newGroupTopic, setNewGroupTopic] = useState('');
  const [createGroupError, setCreateGroupError] = useState<string | null>(null);

  // Topic Editing State
  const activeGroup = urlGroups.find(g => g.id === activeUrlGroupId);
  const [isEditingTopic, setIsEditingTopic] = useState(false);
  const [currentTopicInput, setCurrentTopicInput] = useState(activeGroup?.topic || '');
  
  useEffect(() => {
    if (activeGroup) {
      setCurrentTopicInput(activeGroup.topic || '');
    }
    setIsEditingTopic(false); // Cancel editing when group changes
  }, [activeUrlGroupId, activeGroup]);


  const isValidUrl = (urlString: string): boolean => {
    try {
      new URL(urlString);
      return true;
    } catch (e) {
      return false;
    }
  };

  const handleAddUrl = () => {
    if (!currentUrlInput.trim()) {
      setError('URL cannot be empty.');
      return;
    }
    if (!isValidUrl(currentUrlInput)) {
      setError('Invalid URL format. Please include http:// or https://');
      return;
    }
    if (urls.length >= maxUrls) {
      setError(`You can add a maximum of ${maxUrls} URLs to the current group.`);
      return;
    }
    if (urls.includes(currentUrlInput)) {
      setError('This URL has already been added to the current group.');
      return;
    }
    onAddUrl(currentUrlInput);
    setCurrentUrlInput('');
    setError(null);
  };

  const handleCreateGroup = () => {
    if (!newGroupName.trim()) {
      setCreateGroupError("Group name cannot be empty.");
      return;
    }
    const max = Number(newGroupMaxUrls);
    if (isNaN(max) || max < 1 || max > 50) {
      setCreateGroupError("Max URLs must be a number between 1 and 50.");
      return;
    }
    onCreateGroup(newGroupName, max, newGroupTopic);
    setIsCreateModalOpen(false);
    setNewGroupName('');
    setNewGroupMaxUrls(20);
    setNewGroupTopic('');
    setCreateGroupError(null);
  };

  const handleDeleteGroup = () => {
    if (!isCurrentGroupDeletable) return;
    if (window.confirm(`Are you sure you want to delete the group "${activeGroup?.name}"? This action cannot be undone.`)) {
      onDeleteGroup(activeUrlGroupId);
    }
  };

  const handleClearAllUrls = () => {
    if (urls.length > 0 && window.confirm(`Are you sure you want to clear all ${urls.length} URLs from "${activeGroup?.name}"? This action cannot be undone.`)) {
      onClearUrls(activeUrlGroupId);
    }
  };

  const handleTopicUpdate = () => {
    onUpdateGroupTopic(activeUrlGroupId, currentTopicInput);
    setIsEditingTopic(false);
  };

  const groupedUrlsByTopic = urlGroups.reduce((acc, group) => {
    const topic = group.topic || 'Uncategorized';
    if (!acc[topic]) {
      acc[topic] = [];
    }
    acc[topic].push(group);
    return acc;
  }, {} as Record<string, URLGroup[]>);

  const activeGroupName = activeGroup?.name || "Unknown Group";

  return (
    <>
      <div className="p-3 md:p-4 bg-[#1E1E1E] shadow-md md:rounded-xl h-full flex flex-col md:border border-[rgba(255,255,255,0.05)]">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xl font-semibold text-[#E2E2E2]">Knowledge Base</h2>
          {onCloseSidebar && (
            <button
              onClick={onCloseSidebar}
              className="p-1 text-[#A8ABB4] hover:text-white rounded-md hover:bg-white/10 transition-colors md:hidden"
              aria-label="Close knowledge base"
            >
              <X size={24} />
            </button>
          )}
        </div>
        
        <div className="mb-2">
          <div className="flex justify-between items-center mb-1">
            <label htmlFor="url-group-select-kb" className="block text-sm font-medium text-[#A8ABB4]">
              Active URL Group
            </label>
            <div className="flex items-center gap-2">
              <button onClick={() => setIsCreateModalOpen(true)} className="flex items-center gap-1 text-xs text-[#A8ABB4] hover:text-white transition-colors" aria-label="Create new URL group">
                <Plus size={14} /> New
              </button>
              <button onClick={handleDeleteGroup} disabled={!isCurrentGroupDeletable} className="flex items-center gap-1 text-xs text-[#A8ABB4] hover:text-[#f87171] transition-colors disabled:text-[#4A4A4A] disabled:cursor-not-allowed" aria-label="Delete current URL group">
                <Trash2 size={14} /> Delete
              </button>
            </div>
          </div>
          <div className="relative w-full">
            <select
              id="url-group-select-kb"
              value={activeUrlGroupId}
              onChange={(e) => onSetGroupId(e.target.value)}
              className="w-full py-2 pl-3 pr-8 appearance-none border border-[rgba(255,255,255,0.1)] bg-[#2C2C2C] text-[#E2E2E2] rounded-md focus:ring-1 focus:ring-white/20 focus:border-white/20 text-sm"
            >
              {Object.entries(groupedUrlsByTopic).map(([topic, groups]) => (
                <optgroup key={topic} label={topic}>
                  {groups.map(group => (
                    <option key={group.id} value={group.id}>
                      {group.name}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#A8ABB4] pointer-events-none" aria-hidden="true" />
          </div>
        </div>
        
        <div className="mb-3 p-2.5 bg-[#2C2C2C] rounded-lg border border-[rgba(255,255,255,0.05)]">
          <div className="flex justify-between items-center">
              <label className="text-xs font-medium text-[#A8ABB4]">Topic</label>
              {!isEditingTopic && (
                <button onClick={() => setIsEditingTopic(true)} className="flex items-center gap-1 text-xs text-[#A8ABB4] hover:text-white transition-colors" aria-label="Edit topic">
                  <Edit2 size={12} /> Edit
                </button>
              )}
          </div>
          {isEditingTopic ? (
            <div className="flex items-center gap-2 mt-1.5">
              <input
                type="text"
                value={currentTopicInput}
                onChange={(e) => setCurrentTopicInput(e.target.value)}
                placeholder="e.g., Project X"
                className="flex-grow h-7 py-1 px-2 border border-[rgba(255,255,255,0.1)] bg-[#1E1E1E] text-[#E2E2E2] placeholder-[#777777] rounded-md focus:ring-1 focus:ring-white/20 focus:border-white/20 transition-shadow text-sm"
                onKeyPress={(e) => e.key === 'Enter' && handleTopicUpdate()}
                autoFocus
              />
              <button onClick={handleTopicUpdate} className="h-7 w-7 p-1 bg-white/[.12] hover:bg-white/20 text-white rounded-md transition-colors flex items-center justify-center flex-shrink-0" aria-label="Save topic"><Check size={16} /></button>
              <button onClick={() => setIsEditingTopic(false)} className="h-7 w-7 p-1 bg-white/[.08] hover:bg-white/15 text-white rounded-md transition-colors flex items-center justify-center flex-shrink-0" aria-label="Cancel edit"><XIcon size={16} /></button>
            </div>
          ) : (
            <p className="text-sm text-white mt-1 truncate" title={activeGroup?.topic || 'Uncategorized'}>{activeGroup?.topic || 'Uncategorized'}</p>
          )}
        </div>

        <div className="flex items-center gap-2 mb-1">
          <input type="url" value={currentUrlInput} onChange={(e) => setCurrentUrlInput(e.target.value)} placeholder="https://docs.example.com" className="flex-grow h-8 py-1 px-2.5 border border-[rgba(255,255,255,0.1)] bg-[#2C2C2C] text-[#E2E2E2] placeholder-[#777777] rounded-lg focus:ring-1 focus:ring-white/20 focus:border-white/20 transition-shadow text-sm" onKeyPress={(e) => e.key === 'Enter' && handleAddUrl()} />
          <button onClick={handleAddUrl} disabled={urls.length >= maxUrls} className="h-8 w-8 p-1.5 bg-white/[.12] hover:bg-white/20 text-white rounded-lg transition-colors disabled:bg-[#4A4A4A] disabled:text-[#777777] flex items-center justify-center" aria-label="Add URL">
            <Plus size={16} />
          </button>
        </div>
        {error && <p className="text-xs text-[#f87171] mt-1 mb-2">{error}</p>}
        
        <div className="flex justify-between items-center mt-3 mb-2 pt-3 border-t border-[rgba(255,255,255,0.05)]">
            <h3 className="text-sm font-medium text-[#A8ABB4]">
                Group URLs ({urls.length}/{maxUrls})
            </h3>
            <button
                onClick={handleClearAllUrls}
                disabled={urls.length === 0}
                className="flex items-center gap-1 text-xs text-[#A8ABB4] hover:text-[#f87171] transition-colors disabled:text-[#4A4A4A] disabled:cursor-not-allowed"
                aria-label="Clear all URLs"
            >
                <Trash2 size={12} /> Clear All
            </button>
        </div>

        <div className="flex-grow overflow-y-auto space-y-2 chat-container">
          {urls.length === 0 && (
            <div className="text-[#777777] text-center py-3 text-sm">
                <p>Add documentation URLs to the group "{activeGroupName}" to start querying.</p>
                {urls.length >= maxUrls && <p className="text-xs text-[#fbbf24] mt-2">Maximum {maxUrls} URLs reached for this group.</p>}
            </div>
          )}
          {urls.map((url) => (
            <div key={url} className="flex items-center justify-between p-2.5 bg-[#2C2C2C] border border-[rgba(255,255,255,0.05)] rounded-lg hover:shadow-sm transition-shadow">
              <a href={url} target="_blank" rel="noopener noreferrer" className="text-xs text-[#79B8FF] hover:underline truncate" title={url}>
                {url}
              </a>
              <button onClick={() => onRemoveUrl(url)} className="p-1 text-[#A8ABB4] hover:text-[#f87171] rounded-md hover:bg-[rgba(255,0,0,0.1)] transition-colors flex-shrink-0 ml-2" aria-label={`Remove ${url}`}>
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
        
        <div className="mt-4 pt-4 border-t border-[rgba(255,255,255,0.05)]">
          <button
            onClick={onSaveChanges}
            disabled={!hasUnsavedChanges}
            className="w-full flex items-center justify-center gap-2 h-9 px-4 py-2 text-sm font-semibold rounded-md transition-colors bg-[#79B8FF] text-black hover:enabled:bg-opacity-90 disabled:bg-[#4A4A4A] disabled:text-[#777777] disabled:cursor-not-allowed"
          >
            {hasUnsavedChanges ? (
              'Save Changes'
            ) : (
              <>
                <Check size={16} />
                All Changes Saved
              </>
            )}
          </button>
        </div>
      </div>
      
      {isCreateModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-40 flex items-center justify-center p-4" onClick={() => setIsCreateModalOpen(false)} aria-modal="true" role="dialog">
          <div className="bg-[#2C2C2C] border border-[rgba(255,255,255,0.1)] rounded-lg shadow-xl p-6 w-full max-w-md" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-semibold text-white mb-4">Create New URL Group</h3>
            <div className="space-y-4">
              <div>
                <label htmlFor="new-group-name" className="block text-sm font-medium text-[#A8ABB4] mb-1.5">Group Name</label>
                <input id="new-group-name" type="text" value={newGroupName} onChange={(e) => { setNewGroupName(e.target.value); if (createGroupError) setCreateGroupError(null); }} placeholder="e.g., My Project Docs" className="w-full h-9 py-1 px-2.5 border border-[rgba(255,255,255,0.1)] bg-[#1E1E1E] text-[#E2E2E2] placeholder-[#777777] rounded-md focus:ring-1 focus:ring-white/20 focus:border-white/20 transition-shadow text-sm" autoFocus />
              </div>
              <div>
                <label htmlFor="new-group-max-urls" className="block text-sm font-medium text-[#A8ABB4] mb-1.5">Maximum Number of URLs</label>
                <input id="new-group-max-urls" type="number" value={newGroupMaxUrls} onChange={(e) => { setNewGroupMaxUrls(e.target.value); if (createGroupError) setCreateGroupError(null); }} placeholder="e.g., 20" className="w-full h-9 py-1 px-2.5 border border-[rgba(255,255,255,0.1)] bg-[#1E1E1E] text-[#E2E2E2] placeholder-[#777777] rounded-md focus:ring-1 focus:ring-white/20 focus:border-white/20 transition-shadow text-sm" min="1" max="50" />
              </div>
               <div>
                <label htmlFor="new-group-topic" className="block text-sm font-medium text-[#A8ABB4] mb-1.5">Topic (Optional)</label>
                <input id="new-group-topic" type="text" value={newGroupTopic} onChange={(e) => setNewGroupTopic(e.target.value)} placeholder="e.g., Gemini API" className="w-full h-9 py-1 px-2.5 border border-[rgba(255,255,255,0.1)] bg-[#1E1E1E] text-[#E2E2E2] placeholder-[#777777] rounded-md focus:ring-1 focus:ring-white/20 focus:border-white/20 transition-shadow text-sm" onKeyPress={(e) => e.key === 'Enter' && handleCreateGroup()} />
              </div>
            </div>
            {createGroupError && <p className="text-xs text-[#f87171] mt-3">{createGroupError}</p>}
            <div className="mt-6 flex justify-end gap-3">
              <button onClick={() => setIsCreateModalOpen(false)} className="px-4 py-2 text-sm font-medium text-white bg-white/10 rounded-md hover:bg-white/20 transition-colors">Cancel</button>
              <button onClick={handleCreateGroup} className="px-4 py-2 text-sm font-medium bg-[#79B8FF] text-black rounded-md hover:bg-opacity-90 transition-colors">Create Group</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default KnowledgeBaseManager;