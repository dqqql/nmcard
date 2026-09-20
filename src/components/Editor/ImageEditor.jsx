import React, { useRef } from 'react';
import { Image as ImageIcon, Upload, Trash2, Sliders, Eye } from 'lucide-react';

export default function ImageEditor({ image = {}, onChangeImage }) {
  const fileInputRef = useRef(null);

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (uploadEvent) => {
      onChangeImage({
        ...image,
        src: uploadEvent.target.result
      });
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    onChangeImage({
      ...image,
      src: ''
    });
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const updateImgField = (field, value) => {
    onChangeImage({
      ...image,
      [field]: value
    });
  };

  return (
    <div className="editor-section image-editor-section">
      <div className="section-title">
        <span>立绘插画与水墨图层</span>
        {image.src && (
          <button
            type="button"
            className="btn-item-del"
            onClick={handleRemoveImage}
            title="移除背景立绘"
          >
            <Trash2 size={13} />
            <span>移除插图</span>
          </button>
        )}
      </div>

      {!image.src ? (
        <div
          className="image-upload-dropzone"
          onClick={() => fileInputRef.current?.click()}
        >
          <Upload size={24} className="text-muted" />
          <span className="upload-title">点击上传卡片立绘或背景插图</span>
          <span className="upload-sub">支持 PNG / JPG / WebP，可调节水墨墨晕融入宣纸</span>
          <input
            type="file"
            ref={fileInputRef}
            style={{ display: 'none' }}
            accept="image/*"
            onChange={handleFileUpload}
          />
        </div>
      ) : (
        <div className="image-controls-panel">
          <div className="form-row">
            <div className="form-group flex-1">
              <label className="form-label">水墨渲染风格</label>
              <select
                className="form-select"
                value={image.inkStyle || 'none'}
                onChange={e => updateImgField('inkStyle', e.target.value)}
              >
                <option value="none">原图本色</option>
                <option value="wash">水墨烟云（高漫反射淡入）</option>
                <option value="contrast">浓墨黑白（硬朗高对比）</option>
                <option value="silhouette">玄影剪影（暗调烘托）</option>
              </select>
            </div>

            <div className="form-group flex-1">
              <label className="form-label">
                墨韵透明度：{Math.round((image.opacity ?? 0.2) * 100)}%
              </label>
              <input
                type="range"
                min="0.05"
                max="1.0"
                step="0.05"
                value={image.opacity ?? 0.2}
                onChange={e => updateImgField('opacity', parseFloat(e.target.value))}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group flex-1">
              <label className="form-label">立绘缩放：{image.scale ?? 100}%</label>
              <input
                type="range"
                min="30"
                max="250"
                step="5"
                value={image.scale ?? 100}
                onChange={e => updateImgField('scale', parseInt(e.target.value))}
              />
            </div>

            <div className="form-group flex-1">
              <label className="form-label">水平位置 X：{image.posX ?? 50}%</label>
              <input
                type="range"
                min="0"
                max="100"
                step="1"
                value={image.posX ?? 50}
                onChange={e => updateImgField('posX', parseInt(e.target.value))}
              />
            </div>

            <div className="form-group flex-1">
              <label className="form-label">垂直位置 Y：{image.posY ?? 50}%</label>
              <input
                type="range"
                min="0"
                max="100"
                step="1"
                value={image.posY ?? 50}
                onChange={e => updateImgField('posY', parseInt(e.target.value))}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
