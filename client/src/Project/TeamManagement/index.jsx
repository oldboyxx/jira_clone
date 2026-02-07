import React, { useMemo, useState } from 'react';
import PropTypes from 'prop-types';

import { Avatar, Breadcrumbs, Button, Input } from 'shared/components';

import {
  Page,
  Header,
  Heading,
  HeaderActions,
  Content,
  SearchRow,
  MembersList,
  MemberRow,
  MemberMain,
  MemberName,
  MemberEmail,
  EmptyState,
} from './Styles';

const propTypes = {
  project: PropTypes.object.isRequired,
};

const TeamManagement = ({ project }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredUsers = useMemo(() => {
    const normalized = searchTerm.trim().toLocaleLowerCase();
    if (!normalized) return project.users;

    return project.users.filter(user => {
      const name = (user.name || '').toLocaleLowerCase();
      const email = (user.email || '').toLocaleLowerCase();
      return name.includes(normalized) || email.includes(normalized);
    });
  }, [project.users, searchTerm]);

  return (
    <Page>
      <Content>
        <Breadcrumbs items={['Projects', project.name, 'Team']} />

        <Header>
          <Heading>
            <h1>Team</h1>
            <span>{project.users.length} members</span>
          </Heading>

          <HeaderActions>
            <Button variant="primary" icon="plus" disabled>
              Invite member
            </Button>
          </HeaderActions>
        </Header>

        <SearchRow>
          <Input
            icon="search"
            value={searchTerm}
            onChange={value => setSearchTerm(value)}
            placeholder="Search members by name or email..."
          />
        </SearchRow>

        {filteredUsers.length === 0 ? (
          <EmptyState>No members match your search.</EmptyState>
        ) : (
          <MembersList>
            {filteredUsers.map(user => (
              <MemberRow key={user.id}>
                <Avatar size={32} avatarUrl={user.avatarUrl} name={user.name} />
                <MemberMain>
                  <MemberName>{user.name}</MemberName>
                  {user.email && <MemberEmail>{user.email}</MemberEmail>}
                </MemberMain>
              </MemberRow>
            ))}
          </MembersList>
        )}
      </Content>
    </Page>
  );
};

TeamManagement.propTypes = propTypes;

export default TeamManagement;

