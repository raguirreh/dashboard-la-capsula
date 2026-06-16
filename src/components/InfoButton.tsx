import { useState } from 'react';
import { Modal, Typography, Tag, Divider, Button } from 'antd';
import { InfoCircleOutlined, LinkOutlined, DatabaseOutlined, FunctionOutlined } from '@ant-design/icons';

const { Text, Paragraph } = Typography;

export interface MetricInfo {
  title: string;
  description: string;
  formula?: string;
  source?: string;
  sourceLink?: string;
  notes?: string;
}

interface Props {
  info: MetricInfo;
  size?: number;
}

export default function InfoButton({ info, size = 13 }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <InfoCircleOutlined
        onClick={(e) => { e.stopPropagation(); setOpen(true); }}
        style={{
          fontSize: size,
          color: '#bbb',
          cursor: 'pointer',
          transition: 'color 0.2s',
          flexShrink: 0,
        }}
        onMouseEnter={(e) => (e.currentTarget.style.color = '#1560FF')}
        onMouseLeave={(e) => (e.currentTarget.style.color = '#bbb')}
      />

      <Modal
        open={open}
        onCancel={() => setOpen(false)}
        footer={null}
        width={480}
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <InfoCircleOutlined style={{ color: '#1560FF' }} />
            <span style={{ fontSize: 15 }}>{info.title}</span>
          </div>
        }
      >
        <div style={{ padding: '4px 0' }}>
          {/* Descripción */}
          <Paragraph style={{ fontSize: 14, color: '#444', marginBottom: 16 }}>
            {info.description}
          </Paragraph>

          {/* Fórmula */}
          {info.formula && (
            <>
              <Divider style={{ margin: '12px 0' }} />
              <div style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                  <FunctionOutlined style={{ color: '#7c3aed' }} />
                  <Text strong style={{ fontSize: 12 }}>Fórmula</Text>
                </div>
                <div style={{
                  background: '#f5f3ff',
                  border: '1px solid #e9d5ff',
                  borderRadius: 8,
                  padding: '8px 12px',
                  fontFamily: 'monospace',
                  fontSize: 13,
                  color: '#7c3aed',
                }}>
                  {info.formula}
                </div>
              </div>
            </>
          )}

          {/* Fuente */}
          {info.source && (
            <>
              <Divider style={{ margin: '12px 0' }} />
              <div style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                  <DatabaseOutlined style={{ color: '#0ea5e9' }} />
                  <Text strong style={{ fontSize: 12 }}>Fuente de datos</Text>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <Tag color="blue" style={{ fontSize: 12, padding: '2px 8px' }}>{info.source}</Tag>
                  {info.sourceLink && (
                    <Button
                      type="link"
                      size="small"
                      icon={<LinkOutlined />}
                      href={info.sourceLink}
                      target="_blank"
                      style={{ padding: 0, fontSize: 12 }}
                    >
                      Abrir en Google Sheets
                    </Button>
                  )}
                </div>
              </div>
            </>
          )}

          {/* Notas */}
          {info.notes && (
            <>
              <Divider style={{ margin: '12px 0' }} />
              <div style={{
                background: '#fffbeb',
                border: '1px solid #fde68a',
                borderRadius: 8,
                padding: '8px 12px',
                fontSize: 12,
                color: '#92400e',
              }}>
                ⚠️ {info.notes}
              </div>
            </>
          )}
        </div>
      </Modal>
    </>
  );
}
