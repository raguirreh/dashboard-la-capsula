import { Card, Statistic, Tooltip } from 'antd';
import { InfoCircleOutlined } from '@ant-design/icons';
import type { ReactNode } from 'react';

interface Props {
  title: string;
  value: number;
  suffix?: string;
  prefix?: ReactNode;
  tooltip?: string;
  color?: string;
  precision?: number;
  trend?: 'up' | 'down' | 'neutral';
}

export default function MetricCard({ title, value, suffix, prefix, tooltip, color, precision = 0 }: Props) {
  return (
    <Card
      size="small"
      style={{ borderTop: `3px solid ${color || '#7c3aed'}` }}
    >
      <Statistic
        title={
          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            {title}
            {tooltip && (
              <Tooltip title={tooltip}>
                <InfoCircleOutlined style={{ fontSize: 12, color: '#999' }} />
              </Tooltip>
            )}
          </span>
        }
        value={value}
        suffix={suffix}
        prefix={prefix}
        precision={precision}
        valueStyle={{ color: color || '#1a1a2e', fontWeight: 700 }}
      />
    </Card>
  );
}
