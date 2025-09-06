import { render, screen, fireEvent } from "@testing-library/react";
import React from "react";
import { vi } from "vitest";

import GenericTable from "@/components/Table/GenericTable";
import { Column } from "@/types/Table";

type Row = { id: number; name: string; email: string };

const mockData: Row[] = [
    { id: 1, name: "João", email: "joao@email.com" },
    { id: 2, name: "Maria", email: "maria@email.com" },
    { id: 3, name: "Pedro", email: "pedro@email.com" },
    { id: 4, name: "Ana", email: "ana@email.com" },
    { id: 5, name: "Carlos", email: "carlos@email.com" },
    { id: 6, name: "Fernanda", email: "fernanda@email.com" },
];

const columns: Column<Row>[] = [
    { key: "name", label: "Nome" },
    { key: "email", label: "E-mail" },
];

describe("GenericTable component", () => {
    it("renders columns and data correctly", () => {
        render(<GenericTable columns={columns} data={mockData} loading={false} />);
        expect(screen.getByText("Nome")).toBeInTheDocument();
        expect(screen.getByText("E-mail")).toBeInTheDocument();
        // The table sorts by name asc by default, so 'Ana' should be first.
        // But pagination is 5 rows, and 'João' is within the first 5 sorted rows.
        expect(screen.getByText("João")).toBeInTheDocument();
    });

    it("shows loading", () => {
        render(<GenericTable columns={columns} data={[]} loading={true} />);
        expect(screen.getByRole("progressbar")).toBeInTheDocument();
    });

    it("shows empty state", () => {
        render(<GenericTable columns={columns} data={[]} loading={false} />);
        expect(screen.getByText("Nenhum registro encontrado")).toBeInTheDocument();
    });

    it("sorts data when a column header is clicked", () => {
        render(<GenericTable columns={columns} data={mockData} loading={false} />);
        // Default sort is asc by name, so 'Ana' is first.
        let rows = screen.getAllByRole("row");
        expect(rows[1]).toHaveTextContent("Ana");

        const nameHeader = screen.getByText("Nome");
        fireEvent.click(nameHeader); // Now sorts desc by name
        rows = screen.getAllByRole("row");
        expect(rows[1]).toHaveTextContent("Pedro");

        fireEvent.click(nameHeader); // Now sorts asc by name
        rows = screen.getAllByRole("row");
        expect(rows[1]).toHaveTextContent("Ana");
    });

    it("handles row selection", () => {
        render(<GenericTable columns={columns} data={mockData} selectable loading={false} />);
        const checkboxes = screen.getAllByRole("checkbox");
        const selectAllCheckbox = checkboxes[0];

        fireEvent.click(selectAllCheckbox);
        screen.getAllByRole("checkbox", { checked: true }).forEach(checkbox => {
            expect(checkbox).toBeChecked();
        });

        fireEvent.click(selectAllCheckbox);
        screen.getAllByRole("checkbox", { checked: false }).forEach(checkbox => {
            expect(checkbox).not.toBeChecked();
        });

        const firstRowCheckbox = screen.getAllByRole("checkbox")[1];
        fireEvent.click(firstRowCheckbox);
        expect(firstRowCheckbox).toBeChecked();
    });

    it("handles row click", () => {
        const onRowClick = vi.fn();
        render(<GenericTable columns={columns} data={mockData} onRowClick={onRowClick} loading={false} />);
        // Default sort is asc by name, so 'Ana' is the first data row.
        const firstRow = screen.getByText("Ana").closest("tr");
        if (firstRow) {
            fireEvent.click(firstRow);
        }
        expect(onRowClick).toHaveBeenCalledWith(mockData.find(d => d.name === 'Ana'));
    });

    it("handles row actions", () => {
        const onActionClick = vi.fn();
        const rowActions = [{ label: "Edit", onClick: onActionClick, icon: <span>Edit</span> }];
        render(<GenericTable columns={columns} data={mockData} rowActions={rowActions} loading={false} />);
        // Default sort is asc by name, so 'Ana' is the first data row.
        const actionButton = screen.getAllByText("Edit")[0];
        fireEvent.click(actionButton);
        expect(onActionClick).toHaveBeenCalledWith(mockData.find(d => d.name === 'Ana'));
    });

    it("handles pagination", () => {
        render(<GenericTable columns={columns} data={mockData} loading={false} />);
        // Default sort by name asc: Ana, Carlos, Fernanda, João, Maria (5 per page)
        expect(screen.getByText("Ana")).toBeInTheDocument();
        expect(screen.queryByText("Pedro")).not.toBeInTheDocument();

        const nextPageButton = screen.getByRole("button", { name: /next page/i });
        fireEvent.click(nextPageButton);

        expect(screen.queryByText("Ana")).not.toBeInTheDocument();
        expect(screen.getByText("Pedro")).toBeInTheDocument();
    });

    it("uses custom render function for a column", () => {
        const customColumns: Column<Row>[] = [
            { key: "name", label: "Nome" },
            {
                key: "email",
                label: "E-mail",
                render: (value) => <a href={`mailto:${value}`}>{value}</a>,
            },
        ];
        render(<GenericTable columns={customColumns} data={mockData} loading={false} />);
        const emailLink = screen.getByText("joao@email.com");
        expect(emailLink).toBeInTheDocument();
        expect(emailLink.closest("a")).toHaveAttribute("href", "mailto:joao@email.com");
    });

    it("handles server-side pagination", () => {
        const onPageChange = vi.fn();
        const pagination = {
            totalItems: 100,
            currentPage: 0,
            pageSize: 5,
            onPageChange: onPageChange,
        };
        render(<GenericTable columns={columns} data={mockData} pagination={pagination} loading={false} />);
        const nextPageButton = screen.getByRole("button", { name: /next page/i });
        fireEvent.click(nextPageButton);
        expect(onPageChange).toHaveBeenCalledWith(1, 5);
    });
});
