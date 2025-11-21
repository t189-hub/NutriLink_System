import React from 'react';

export const Settings: React.FC = () => {
    return (
        <div className="p-6">
            <h3 className="text-lg font-medium">系統原始碼</h3>
            <p className="text-gray-500">此檔案為匯出功能的核心組件。</p>
            <p>註：為避免遞迴引用，下載的原始碼中 Settings.tsx 內容已被簡化。</p>
        </div>
    );
};