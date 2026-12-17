import { type Dispatch, type SetStateAction } from 'react';

import * as Tabs from '@radix-ui/react-tabs';

import { type MessageKey, useNames, useTranslation } from '@/i18n';

import { learnMethod } from './dataArrays';
import { regionNames } from './games';

interface IProps {
  toggle?: number;
  setToggle: Dispatch<SetStateAction<number>>;
}

interface ILearnProps extends IProps {
  setLearn: Dispatch<SetStateAction<any>>;
}

export const LearnMethod = ({ setToggle, setLearn }: ILearnProps) => {
  const { t } = useTranslation();
  return (
    <Tabs.List className="TabsList" aria-label={t(`learn.switch`)}>
      {Object.keys(learnMethod)?.map((l, i) => (
        <Tabs.Trigger
          className="TabsTrigger"
          value={String(i)}
          onClick={() => {
            setToggle(i);
            setLearn(learnMethod[l]);
          }}
          key={learnMethod[l]}
        >
          {t(`learn.${learnMethod[l]}` as MessageKey)}
        </Tabs.Trigger>
      ))}
    </Tabs.List>
  );
};

// The tabs of the regions: their value is the region name
export const RegionsMethod = () => {
  const { t } = useTranslation();
  const names = useNames();
  return (
    <Tabs.List
      className="TabsList TabsListOverflow"
      aria-label={t(`locations.regions`)}
    >
      {regionNames.map((r) => (
        <Tabs.Trigger className="TabsTrigger" value={r} key={r}>
          {names(`region`, r)}
        </Tabs.Trigger>
      ))}
    </Tabs.List>
  );
};
